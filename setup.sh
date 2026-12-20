#!/bin/sh
# Tạo .env với khóa ngẫu nhiên. Không ghi đè .env đã có.
set -eu
cd "$(dirname "$0")"
if [ -e .env ]; then echo ".env đã có, giữ nguyên."; exit 0; fi
umask 077
rnd() { od -An -N32 -tx1 /dev/urandom | tr -d ' \n'; }
sed -e "s/^SSO_SECRET=$/SSO_SECRET=$(rnd)/" -e "s/^SESSION_SECRET=$/SESSION_SECRET=$(rnd)/" -e "s/^DB_PASSWORD=$/DB_PASSWORD=$(rnd)/" .env.example > .env
echo "Đã tạo .env. Chạy tiếp: docker compose up -d --build"
