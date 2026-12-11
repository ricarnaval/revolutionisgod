const body = `¡Hola! 🎉

🎁 Regalos y sorteos<br/>🍕 Comida y bebida sin alcohol ilimitada<br/>🎤 Conferencia<br/>🎶 Conciertos<br/>🙌 Juegos en grupo<br/>🎧 DJ y mucha fiesta

📅 26 de diciembre<br/>🕖 De 19:00 a 00:00 h

- Compartiendo el cartel y la información.<br/>- Difundiéndolo entre otras parroquias.

*Revolution is GOD* es *mucha fiesta*`;

const html = body
  .replace(/<\s*br\s*\/?\s*>/gi, "\n")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/\*(?!\s)([^*\n]+?)\*(?!\*)/g, "<strong>$1</strong>")
  .split("\n\n")
  .map((p) => `<p style="margin:0 0 14px">${p.split("\n").join("<br/>")}</p>`)
  .join("");

const ltCount = (html.match(/&lt;/g) || []).length;
console.log("&lt; restantes:", ltCount);
console.log("---");
console.log(html.slice(0, 950));
