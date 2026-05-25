FROM nginx:alpine

# Configura o nginx para escutar na porta 19021
RUN sed -i 's/listen\s*80;/listen 19021;/g' /etc/nginx/conf.d/default.conf

COPY index.html /usr/share/nginx/html/index.html
EXPOSE 19021
CMD ["nginx", "-g", "daemon off;"]