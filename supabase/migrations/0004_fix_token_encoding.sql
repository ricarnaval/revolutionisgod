-- Revolution is GOD — fix default de tokens (Postgres no soporta base64url)

alter table reservations alter column token set default
  translate(translate(translate(encode(gen_random_bytes(24), 'base64'), '+', '-'), '/', '_'), '=', '');

alter table tickets alter column token set default
  translate(translate(translate(encode(gen_random_bytes(24), 'base64'), '+', '-'), '/', '_'), '=', '');
