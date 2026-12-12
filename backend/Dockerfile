FROM php:8.3-apache

WORKDIR /var/www/html

RUN mkdir -p bootstrap/cache storage/app/private storage/app/public storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs \
    && apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev libpq-dev libzip-dev \
    && docker-php-ext-install mbstring pdo_pgsql pgsql zip \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY . .
COPY apache-vhost.conf /etc/apache2/sites-available/000-default.conf

RUN composer install --no-dev --optimize-autoloader --no-interaction --no-progress \
    && php artisan config:clear \
    && a2enmod rewrite headers \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R ug+rwX storage bootstrap/cache

ENV PORT=10000

CMD ["sh", "-c", "PORT=${PORT:-10000}; printf 'Listen %s\\n' \"$PORT\" > /etc/apache2/ports.conf; sed -i \"s/10000/$PORT/g\" /etc/apache2/sites-available/000-default.conf; php artisan migrate --force && exec apache2-foreground"]
