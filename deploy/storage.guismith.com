# /etc/nginx/sites-available/storage.guismith.com  (domínio sugerido: ajustar se for outro)
# Painel, API e links públicos no mesmo domínio (o cookie de login exige isso):
#   /api/...    -> API (porta 3021, sem o prefixo /api)
#   /files/...  -> API (link público dos arquivos)
#   /...        -> front (porta 3022)

# Limite de tentativas de login por endereço
limit_req_zone $binary_remote_addr zone=storage_login:10m rate=10r/m;

server {
    listen 80;
    listen [::]:80;
    server_name storage.guismith.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name storage.guismith.com;

    ssl_certificate     /etc/letsencrypt/live/storage.guismith.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/storage.guismith.com/privkey.pem;

    # MAX_UPLOAD_MB do .env mais uma folga para o multipart
    client_max_body_size 101m;

    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # A API ignora maiúsculas e a barra final: o limite precisa valer para todas as formas
    location ~* ^/api/v1/auth/login/?$ {
        limit_req zone=storage_login burst=5 nodelay;
        limit_req_status 429;
        rewrite ^ /v1/auth/login break;
        proxy_pass http://127.0.0.1:3021;
    }

    # A barra no final do proxy_pass é o que remove o prefixo /api
    location /api/ {
        proxy_pass http://127.0.0.1:3021/;
    }

    location /files/ {
        proxy_pass http://127.0.0.1:3021;
    }

    location / {
        proxy_pass http://127.0.0.1:3022;
    }
}
