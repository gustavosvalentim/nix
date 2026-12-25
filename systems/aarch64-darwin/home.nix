{ pkgs, lib, inputs, username, config, ... }:

{
  imports = [
    inputs.hunk.homeManagerModules.default
  ];

  # this is internal compatibility configuration
  # for home-manager, don't change this!
  home.stateVersion = "23.05";

  # Disabled for now since we mismatch our versions. See flake.nix for details.
  home.enableNixpkgsReleaseCheck = false;

  xdg.enable = true;

  home.sessionVariables = {
    EDITOR = "nvim";
    PATH   = "$\{ASDF_DATA_DIR:-$HOME/.asdf\}/shims:$PATH";
    OPENCODE_CONFIG = "$HOME/.config/opencode/opencode.jsonc";
  };

  home.packages = let
    packages = import ../../common/packages.nix { inherit pkgs username config; };
    in packages.darwinPackages ++ [
      inputs.herdr.packages.${pkgs.stdenv.hostPlatform.system}.default
    ];

  programs =
    let packages = import ../../common/packages.nix { inherit pkgs username config; };
    in packages.programs;

  fonts.fontconfig.enable = true;

  home.activation.cloneNeovimConfig = lib.hm.dag.entryAfter [ "writeBoundary" "installPackages" "programs.git" ] ''
    echo "Running post-rebuild script" >> /tmp/nix-darwin-activation.log
    REPOSITORY="https://github.com/gustavosvalentim/nvim"
    DIRECTORY="$HOME/.config/nvim"
    if [ ! -d "$DIRECTORY" ]; then
      ${pkgs.git}/bin/git clone "$REPOSITORY" "$DIRECTORY"
    fi
  '';

  # Preserve local Codex app settings and project trust across rebuilds.
  home.activation.syncCodexConfig =
    let python = pkgs.python3.withPackages (ps: [ ps.tomlkit ]);
    in lib.hm.dag.entryAfter [ "writeBoundary" ] ''
      CODEX_DIR="$HOME/.codex"
      SKILLS="gitting-gud stupid worktrunk domain-modeling grill-me grill-with-docs grilling handoff herdr code-review"
      run mkdir -p "$CODEX_DIR/skills" "$CODEX_DIR/agents"

      run ${python}/bin/python3 ${../../common/codex/sync-config.py} \
        ${../../common/codex/config.toml} "$CODEX_DIR/config.toml"
      run ${pkgs.coreutils}/bin/install -m 644 ${../../common/codex/AGENTS.md} "$CODEX_DIR/AGENTS.md"
      run ${pkgs.coreutils}/bin/install -m 644 ${../../common/codex/agents/luna-worker.toml} "$CODEX_DIR/agents/luna-worker.toml"

      for skill in $SKILLS; do
        run rm -rf "$CODEX_DIR/skills/$skill"
        run cp -R ${../../common/pi/skills}/$skill "$CODEX_DIR/skills/$skill"
        run chmod -R u+w "$CODEX_DIR/skills/$skill"
      done

      # Keep personal skills available by name without loading them into context.
      for skill_dir in "$CODEX_DIR"/skills/* "$HOME"/.agents/skills/*; do
        [ -f "$skill_dir/SKILL.md" ] || continue
        case "$(basename "$skill_dir")" in
          gitting-gud|plannotator|plannotator-*) continue ;;
        esac

        metadata="$skill_dir/agents/openai.yaml"
        if [ ! -f "$metadata" ]; then
          run mkdir -p "$skill_dir/agents"
          run touch "$metadata"
        elif [ "$(${pkgs.yq-go}/bin/yq '.policy.allow_implicit_invocation' "$metadata")" = false ]; then
          continue
        fi
        run ${pkgs.yq-go}/bin/yq -i '.policy.allow_implicit_invocation = false' "$metadata"
      done
    '';

  # Pi mutates settings.json, so deploy managed configuration by copying rather
  # than symlinking it from the Nix store. Credentials, sessions, packages, and
  # other runtime state in ~/.pi remain unmanaged.
  home.activation.syncPiConfig = lib.hm.dag.entryAfter [ "writeBoundary" ] ''
    PI_DIR="$HOME/.pi/agent"
    SKILLS="gitting-gud stupid worktrunk grill-me grill-with-docs grilling handoff herdr domain-modeling code-review"
    mkdir -p "$PI_DIR/extensions/load-env" "$PI_DIR/skills"

    if [ -e "$PI_DIR/extensions/pi-skill-toggle" ]; then
      chmod -R u+w "$PI_DIR/extensions/pi-skill-toggle"
      rm -rf "$PI_DIR/extensions/pi-skill-toggle"
    fi
    cp -R ${../../common/pi/extensions/pi-skill-toggle} "$PI_DIR/extensions/pi-skill-toggle"
    run ${pkgs.coreutils}/bin/install -m 644 ${../../common/pi/AGENTS.md} "$PI_DIR/AGENTS.md"
    for src in ${../../common/pi/agents}/*.md; do
      run ${pkgs.coreutils}/bin/install -D -m 644 "$src" "$PI_DIR/agents/''${src##*/}"
    done
    run rm -f "$PI_DIR/extensions/subagent/agents.ts" "$PI_DIR/extensions/subagent/index.ts"
    cp ${../../common/pi/settings.json} "$PI_DIR/settings.json"
    run ${pkgs.coreutils}/bin/install -m 644 ${../../common/pi/mcp.json} "$PI_DIR/mcp.json"
    run ${pkgs.coreutils}/bin/install -m 644 ${../../common/pi/ask-user.json} "$PI_DIR/ask-user.json"
    cp ${../../common/pi/extensions/custom-statusline.ts} "$PI_DIR/extensions/custom-statusline.ts"
    cp ${../../common/pi/extensions/save-md.ts} "$PI_DIR/extensions/save-md.ts"
    cp ${../../common/pi/extensions/whimsical.ts} "$PI_DIR/extensions/whimsical.ts"
    cp ${../../common/pi/extensions/tsconfig.json} "$PI_DIR/extensions/tsconfig.json"
    cp ${../../common/pi/extensions/load-env/index.ts} "$PI_DIR/extensions/load-env/index.ts"
    cp ${../../common/pi/extensions/load-env/package.json} "$PI_DIR/extensions/load-env/package.json"
    cp ${../../common/pi/extensions/load-env/README.md} "$PI_DIR/extensions/load-env/README.md"

    for skill in $SKILLS; do
      rm -rf "$PI_DIR/skills/$skill"
      cp -R ${../../common/pi/skills}/$skill "$PI_DIR/skills/$skill"
      chmod -R u+w "$PI_DIR/skills/$skill"
    done
  '';

  # Plannotator saves UI preferences to config.json, so keep it writable.
  # Rebuilds restore managed settings; history and drafts remain unmanaged.
  home.activation.syncPlannotatorConfig = lib.hm.dag.entryAfter [ "writeBoundary" ] ''
    PLANNOTATOR_DIR="${config.xdg.dataHome}/plannotator"
    run mkdir -p "$PLANNOTATOR_DIR"
    run ${pkgs.coreutils}/bin/install -m 644 ${../../common/plannotator/config.json} "$PLANNOTATOR_DIR/config.json"
  '';

  home.file."ghostty-config" = {
    target = "Library/Application Support/com.mitchellh.ghostty/config";
    source = ../../common/ghostty/config;
    force = true;
  };

  home.file."ghostty-jellybeans-theme" = {
    target = ".config/ghostty/themes/jellybeans";
    source = ../../common/ghostty/themes/jellybeans;
  };

  home.file."ghostty-luna-theme" = {
    target = ".config/ghostty/themes/luna";
    source = "${inputs.luna}/extras/ghostty/luna";
  };

  # Workaround for muting ghostty when resizing split windows
  # https://github.com/ghostty-org/ghostty/discussions/5521#discussioncomment-12306028
  home.file."macos-default-keybinding" = {
    target = "/Users/${username}/Library/KeyBindings/DefaultKeyBinding.dict";
    source = ../../common/macos/DefaultKeyBinding.dict;
  };

  home.file."opencode-config" = {
    target = "/Users/${username}/.config/opencode/opencode.jsonc";
    source = ../../common/opencode/opencode.jsonc;
  };

  home.file."herdr-config" = {
    target = "/Users/${username}/.config/herdr/config.toml";
    source = ../../common/herdr/config.toml;
    force = true;
  };

  # home.activation.worktrunkConfigure = lib.hm.dag.entryAfter [ "writeBoundary" "installPackages" ] ''
  #   /opt/homebrew/bin/wt config shell install
  # '';

}
