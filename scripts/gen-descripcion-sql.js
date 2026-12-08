const text = `¿Y si celebramos la Navidad de una forma diferente? ❤️
Desde Revolution is GOD queremos reunir a jóvenes con ganas de conocer gente nueva, compartir la fe, disfrutar, bailar y celebrar juntos la Navidad, siempre con Jesús en el centro.
Hemos preparado una noche muy especial en la que no faltarán la música, los conciertos, las risas, los juegos, las sorpresas y, sobre todo, las ganas de pasarlo bien.
No importa de qué comunidad vengas, si vienes con amigos o si vienes solo. Queremos que todos os sintáis parte de esta gran familia.
Además, esta fiesta tiene un propósito muy especial: conseguir que más niños puedan vivir la ilusión de recibir sus regalos el día de Reyes.

🎉 ¿Qué hemos preparado para ti?
Durante las cinco horas de fiesta podrás disfrutar de:
🎁 Regalos y sorpresas: tenemos preparadas varias sorpresas para los asistentes.
🎟️ Sorteos: con diferentes premios durante el evento.
🍔 Comida y bebida sin alcohol ilimitadas: incluidas en el precio de la entrada.
✝️ Conferencia: un momento para compartir, reflexionar y vivir el verdadero sentido de la Navidad.
🎶 Conciertos en directo: música cristiana y navideña para cantar y celebrar juntos.
🙌 Juegos y dinámicas en grupo: una oportunidad para conocer gente nueva y hacer nuevas amistades.
🎧 Fiesta con DJ: terminaremos la noche bailando y disfrutando de la música todos juntos.

❤️ Una fiesta con un propósito solidario
El 100 % de lo recaudado será destinado íntegramente a la asociación Reyes Magos de Verdad.
Gracias a vuestra participación se podrá comprar y entregar regalos a niños que, por diferentes circunstancias, no tienen la oportunidad de recibirlos el día de Reyes.
Queremos que nuestra celebración se convierta también en un motivo de alegría e ilusión para ellos.
Además, si tienes juguetes en buen estado que ya no utilizas, puedes traerlos el día del evento para donarlos y darles una segunda vida.
¡Cada pequeño gesto cuenta!

📍 ¿Dónde se celebra?
La fiesta tendrá lugar en Seven Arroyomolinos (Madrid).
Habrá parking gratuito para todos aquellos que vengáis en coche.

🎟️ Reservas y condiciones de acceso
La entrada solidaria tiene un precio de 20 € por persona.
El 100 % de lo recaudado será destinado a Reyes Magos de Verdad.
La entrada incluye todas las actividades, conciertos, fiesta con DJ, comida y bebida sin alcohol ilimitadas.
El aforo es limitado y es obligatorio reservar previamente a través de nuestra página web.
La reserva se realiza sin necesidad de efectuar ningún pago online.
Se aceptarán donaciones de juguetes en buen estado.
Durante todo el evento no se servirán bebidas alcohólicas.
⚠️ IMPORTANTE: el pago de la entrada se realizará exclusivamente en efectivo, en taquilla, el mismo día del evento. No se admitirán pagos con tarjeta.

🤍 ¿Te vienes?
Una noche para celebrar la Navidad, vivir nuestra fe, conocer gente, disfrutar y ayudar a quienes más lo necesitan.
Comparte esta fiesta con tus amigos, tu grupo o tu comunidad. Cuantos más seamos, a más niños podremos ayudar a recuperar la ilusión del día de Reyes.
📲 Síguenos en Instagram: @revolution_is_god

Revolution is GOD — Jóvenes con ganas de revolucionar.`;

const sql = "-- Revolution is GOD — descripción completa de la fiesta (saltos de línea)\n-- Ejecutar en Supabase SQL Editor.\n\nupdate events\nset description = $desc$\n" + text + "\n$desc$\nwhere slug = 'navidad-solidaria-2026';\n";

require("fs").writeFileSync("supabase/migrations/0010_descripcion_fiesta.sql", sql, "utf8");
console.log("SQL generado. Longitud:", sql.length);
