# Rules
- Read only the files needed for the current task. Do not scan the whole repo.
- Do only the task asked. No extra features, packages, tests or refactors.
- Do not open the browser, take screenshots or run dev servers. I test myself.
- Edit only the changed lines. Do not rewrite whole files.
- Follow docs/PRD.md and DESIGN.md. Read only the section you need.
- Mock data must use the same field names as prisma/schema.prisma.
- Components get data only through functions in lib/api, never by importing mock files.
- Never run git commit or git push. End with one commit message.
- Reply in at most 5 lines: files changed, how to test, commit message.