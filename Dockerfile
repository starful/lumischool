FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
RUN rm -rf /usr/share/nginx/html/nginx.conf \
      /usr/share/nginx/html/Dockerfile \
      /usr/share/nginx/html/.dockerignore \
      /usr/share/nginx/html/.gcloudignore \
      /usr/share/nginx/html/cloudbuild.yaml \
      /usr/share/nginx/html/storyboard \
      /usr/share/nginx/html/tools \
      /usr/share/nginx/html/README.md \
      /usr/share/nginx/html/.git \
 && find /usr/share/nginx/html -name '.DS_Store' -delete \
 && chmod -R a+rX /usr/share/nginx/html
EXPOSE 8080
