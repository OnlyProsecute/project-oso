# Setting up Nginx

To setup Nginx we've installed it using

```bash
sudo apt-get install nginx
```

After it finished installing we've started the nginx service using

```bash
sudo systemctl start nginx
```

We've also enabled it to start add boot using

```bash
sudo systemctl enable nginx
```

Because we like security we've used openSSL to generate an CA and ssl certificate

```bash
# Generate CA certificate
sudo openssl genrsa -aes256 -out hva.key 4096 && sudo openssl req -x509 -new -nodes -key hva.key -sha256 -days 1826 -out hva.crt

# Generate ssl certificate
sudo openssl req -new -nodes -out ssl.csr -newkey rsa:4096 -keyout ssl.key && sudo openssl x509 -req -in ssl.csr -CA hva.crt -CAkey hva.key -CAcreateserial -out ssl.crt -days 730 -sha256 -extfile v3.ext
```

For the generation of the ssl certificate this config was used

```
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage = digitalSignature, nonRepudiation, keyEncipherment, dataEncipherment
subjectAltName = @alt_names
[alt_names]
IP.1 = YOUR_SERVER_IP
```

We've then created a site with the following config

```
server {

        listen 80 default_server;
        listen [::]:80 default_server;

        listen 443 ssl default_server;
        listen [::]:443 ssl default_server;

        root /home/YOUR_USERNAME/oso/web/dist;
        index index.htm index.html;

        server_name _;

        access_log /home/YOUR_USERNAME/logs/access_log;
        error_log /home/YOUR_USERNAME/logs/error_log;

        ssl_certificate /home/YOUR_USERNAME/ssl/ssl.pem;
        ssl_certificate_key /home/YOUR_USERNAME/ssl/ssl.key;

        location ^~ /.well-known/ {
                try_files $uri /;
        }

        location /mqtt {
                proxy_pass http://localhost:8080/;
                proxy_http_version 1.1;
                proxy_set_header Upgrade $http_upgrade;
                proxy_set_header Connection "upgrade";
                proxy_set_header Host $host;
        }

        location / {
                try_files $uri $uri/ $uri.html /index.html;
        }

        if ($scheme = http) {
               rewrite "^/(?!.well-known)(.*)$" "https://$host/$1" break;
        }
}
```

We have chosen this config because it create a site that forces https and always redirects to index. We need to alway redirect the user to index for our react app to work.

To finalize our setup we restarted the Nginx service using

```bash
sudo systemctl restart nginx
```