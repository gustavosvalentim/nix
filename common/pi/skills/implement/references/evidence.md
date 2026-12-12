# Independent evidence brief

Send only the following brief, filling the inputs. Do not forward implementation or review conversations, walkthroughs, media or conclusions.

> Independently evaluate [ready spec] at [absolute worktree, HEAD and working-content identifier including uncommitted changes]. Normal entry point: [entry]. Setup and safe fixtures: [details, including baseline if relevant]. Choose your own way to exercise each outcome. Do not edit product code, tests or criteria. Write only evidence artifacts under [absolute evidence directory].
>
> Fill [absolute path to templates/evidence.html] as index.html in that directory. Replace placeholders, escape text and output as HTML, repeat the criterion section once per ID and remove unused examples. Keep assets local under assets/ with relative URLs. Use synthetic data. Exclude credentials, private data and sensitive metadata from text, media, logs and traces; omit unsafe artifacts and explain the gap.
>
> Record the tested version, environment, actual steps, expected and observed outcomes and evidence per criterion. Use pass only for directly supported outcomes, fail for observed contradictions and not verified for insufficient evidence. Record failed attempts and unavailable tools. For bugs safely reproduce before and after in isolated environments when possible; label each version and state explicitly what was not observed.
>
> Embed captioned screenshots and playable recordings for relevant visible or time-dependent behavior. For recovery, establish both the visible failure and persisted values after reload when required. Code inspection alone cannot prove visible behavior. Prefer command output, test results or downloadable traces when more probative. Avoid unrelated UI media. Return the report path, result per ID and limitations even if verification is incomplete.
