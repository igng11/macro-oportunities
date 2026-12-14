# Macro Opportunities

Investigación de swing trading en divisas y oro. El objetivo es medir cuánto movimiento queda disponible después de conocer una noticia y pagar los costes de operar. Todavía no hay resultados ni señales validadas.

La aplicación prevista mostrará proyecciones diarias, semanales y mensuales, el backtest que respalda cada una y un registro de las proyecciones emitidas. La duración de una operación queda abierta. Si dos horizontes ofrecen resultados netos comparables, preferimos el más corto.

Universo inicial propuesto para investigación — XAU/USD, EUR/USD, GBP/USD, USD/JPY, AUD/USD y USD/CAD. Las señales simultáneas pueden compartir exposición al dólar.

## M01 · ¿Continúa el movimiento del dólar después de una reunión de la Fed?

Protocolo piloto v0.1, sujeto a revisión antes de consultar resultados. La prueba simplifica el estudio original. El oro se evaluará por separado.

- [Following the Fed, versión de enero de 2024](https://afajof.org/management/viewp.php?n=84952) estudia la respuesta del dólar en distintos regímenes monetarios.
- [USMPD de la Fed de San Francisco](https://www.frbsf.org/research-and-insights/data-and-indicators/us-monetary-policy-event-study-database/) ofrece variaciones intradía alrededor de las comunicaciones del FOMC. Antes de simular, verificar unidades, signos, cobertura, horarios y disponibilidad histórica de cada campo.

### Prueba principal

1. Usar una observación por reunión programada del FOMC con conferencia de prensa. Tomar la ventana conjunta del comunicado y la conferencia. Excluir minutas y reuniones extraordinarias. Registrar cada exclusión y su motivo.
2. Usar el cambio en el rendimiento nominal del Tesoro a dos años durante la ventana como aproximación simple a la revisión de expectativas. También puede reflejar otras noticias. El factor de trayectoria del estudio requiere una prueba independiente.
3. Si el rendimiento sube, vender EUR/USD. Si baja, comprar EUR/USD. Si no cambia o falta el dato, abstenerse.
4. Simular la entrada con la primera cotización negociable a partir de las 10:00 de Nueva York de la siguiente sesión completa, con hora de verano local. Guardar horarios en UTC. Exigir cotización en los primeros cinco minutos. Salir a la misma hora cinco sesiones después. Usar el calendario del proveedor y documentar faltantes sin desplazar las salidas.
5. Comprar al ask y vender al bid. Incorporar comisiones, financiación nocturna y deslizamiento sin duplicar el spread. Si solo hay precios medios, etiquetar el resultado como bruto y publicar el coste máximo que absorbería la media por operación.
6. Medir el retorno medio neto en puntos básicos sobre el nominal, sin apalancamiento. Compararlo con seguir únicamente la dirección del EUR/USD durante la ventana del evento y con mantener siempre la misma dirección en esas fechas.

### Validación y exploración

- Separar cronológicamente el 70 % inicial y el 30 % final de reuniones antes de medir resultados. Mantener cerrado el tramo final hasta fijar reglas, costes y fuente. Identificar el solapamiento con la muestra del estudio. Reservar el seguimiento prospectivo para evidencia nueva.
- Informar cantidad de reuniones, cobertura, media, mediana, porcentaje de aciertos, intervalo de confianza del 95 % por remuestreo de reuniones y resultados por año. Mostrar cuánto cambia la media al retirar la mejor reunión.
- Explorar 1, 3, 10 y 20 sesiones junto a la referencia de 5. Evaluar los otros cuatro pares por separado. Agrupar por reunión al resumir varios pares. No elegir al ganador y presentarlo como prueba principal.
- Si la evidencia es imprecisa, mostrar «inconcluso». No convertir el porcentaje histórico de aciertos en una probabilidad individual sin verificar su calibración.

### Datos pendientes

Verificar si se puede reconstruir la señal con información disponible antes de entrar. Una base publicada con retraso permite estudiar el evento, pero exige otra fuente puntual para operar. Registrar proveedor, versión, fecha de descarga, hora efectiva de disponibilidad y licencia. No publicar datos brutos sin verificar permisos.

## Resultados actuales

- **M01-C** — la reserva temporal obtuvo +26,51 pb brutos a cinco sesiones, con un intervalo de −1,28 a +54,85 pb. No superó el criterio previo y queda como candidata inconclusa. Ver [protocolo](M01C_PROTOCOL.md) y [resultado](M01C_RESULT.md).
- **M01** — la continuación simplificada del EUR/USD después del FOMC fue negativa en desarrollo. Ver [M01.md](M01.md).
- **M04-A y M04-B** — las reglas semanales de oro basadas en tasas reales y dólar no mostraron ventaja. La reserva desde marzo de 2022 permanece cerrada. Ver [M04.md](M04.md).

## Ejecutar la aplicación

```sh
npm install
npm run dev
```

La compilación de producción usa `npm run build` y publica `dist`. Netlify lee esta configuración desde `netlify.toml`.

## Próximas investigaciones

- **M01-C prospectivo** — registrar futuras reuniones sin modificar la regla y resolver una fuente disponible al terminar cada evento.
- **M05** — estudiar divergencias monetarias entre economías.
- **Curso y bibliografía** — extraer una regla por ficha con fuente, información disponible al decidir, entrada, invalidación y salida. Mantener audios, libros y transcripciones fuera del repositorio.
