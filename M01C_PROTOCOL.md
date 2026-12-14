# M01-C · Protocolo previo a validación

Registrado el 14 de diciembre de 2026 antes de consultar la reserva.

## Hipótesis

Después de 2015, una sorpresa restrictiva en la trayectoria esperada de tasas de la Fed tiende a fortalecer el dólar durante las cinco sesiones siguientes. Una sorpresa expansiva tiende a debilitarlo.

## Regla principal

- Universo: reuniones programadas del FOMC desde el 1 de enero de 2015.
- Factor: componente `path` de Gürkaynak, Sack y Swanson calculado con `MP1`, `MP2`, `ED2`, `ED3` y `ED4` de USMPD.
- Ajuste: medias, desviaciones, componentes, rotación y escalas calculados exclusivamente con desarrollo y congelados antes de transformar la reserva.
- Señal: `path > 0` vende EUR/USD. `path < 0` compra EUR/USD.
- Entrada: primera observación H.10 de EUR/USD posterior al evento.
- Salida principal: cinco observaciones H.10 después de la entrada.
- Retorno: puntos básicos simples sobre el nominal, sin apalancamiento.
- Costes: se informa el resultado bruto y el coste máximo que absorbería la media. No se declara operable sin precios bid/ask, financiación y deslizamiento.

## División temporal

- Reuniones completas: 95.
- Desarrollo: primeras 66.
- Reserva: últimas 29, desde el 14 de junio de 2023.
- La reserva se abre una sola vez y únicamente para el horizonte principal de cinco sesiones.

## Desarrollo observado

| Horizonte | N | Positivas | Media | Mediana | IC 95 % |
|---:|---:|---:|---:|---:|---:|
| 1 | 66 | 50,0 % | +1,84 pb | +0,89 pb | −12,51 a +16,49 |
| 3 | 66 | 56,1 % | +12,90 pb | +16,50 pb | −10,75 a +37,05 |
| **5** | **66** | **57,6 %** | **+21,40 pb** | **+16,96 pb** | **−7,24 a +50,98** |
| 10 | 66 | 50,0 % | +23,36 pb | +0,46 pb | −14,91 a +63,84 |
| 20 | 66 | 54,6 % | +26,54 pb | +22,52 pb | −20,86 a +75,67 |

El desarrollo es favorable desde tres sesiones, pero todos sus intervalos incluyen cero. La validación se justifica por la hipótesis externa y se concentra en cinco sesiones.

## Criterio de éxito

M01-C supera la validación estadística solo si el límite inferior del intervalo bootstrap del 95 % para la media bruta de cinco sesiones en la reserva es mayor que cero.

Una media positiva con intervalo que incluya cero queda clasificada como `inconclusa`. Una media igual o inferior a cero queda `descartada`. Incluso si supera el criterio, seguirá pendiente una prueba con precios ejecutables y costes.

## Riesgos conocidos

- USMPD se construye con datos intradía de LSEG y no constituye por sí misma una fuente gratuita disponible al operar.
- H.10 ofrece cotizaciones indicativas del mediodía y se usa como aproximación al precio.
- La muestra reservada tiene solo 29 eventos.
- Las revisiones futuras de USMPD pueden modificar los factores. Los archivos de esta prueba se identifican por SHA-256.
