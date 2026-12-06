# Git Workflow (Panduan untuk repository lokal)

Branch yang disarankan: `main` (stable), `development` (integrasi), dan feature branch seperti `feature/ships-crud`, `feature/trips-crud`, `feature/transactions-crud`.


```bash
git init
git add .
git commit -m "chore: initial LautFlow prototype"
git branch development
git switch -c feature/ships-crud
# setelah perubahan fitur selesai
git add .
git commit -m "feat: add ship management CRUD"
```

Git belum dikonfigurasi pada workspace ini dan belum ada commit yang dibuat. Perintah di atas merupakan panduan, bukan bukti commit.
