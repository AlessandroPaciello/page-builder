# Contratti di prova di pds

Copia dei contratti che i test della pipeline usano: `pds/` non legge i
contratti di un progetto consumatore. È il `contracts_dir` del campo `pds` di
`pds/package.json`. Non è un membro del workspace: `zod` si risolve da
`packages/scripts`.
