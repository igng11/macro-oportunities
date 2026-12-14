# M01-C · Resultado de validación

La regla y el criterio quedaron registrados en el commit [`040ad20`](https://github.com/igng11/macro-oportunities/commit/040ad20126943dd9cf46542a043f173216a82faa) antes de consultar la reserva.

## Veredicto

**Validación inconclusa y prometedora.** La reserva fue positiva, pero no alcanzó el criterio previo de exigir que el límite inferior del intervalo bootstrap del 95 % fuera mayor que cero.

| Métrica principal a cinco sesiones | Reserva |
|---|---:|
| Operaciones completas | 28 |
| Media bruta | **+26,51 pb** |
| Mediana | **+37,63 pb** |
| Operaciones positivas | **57,1 %** |
| IC 95 % de la media | **−1,28 a +54,85 pb** |
| Media sin la mejor operación | **+20,68 pb** |
| Criterio previo superado | **No** |

La reserva contenía 29 reuniones desde el 14 de junio de 2023. La reunión más reciente todavía no tenía cinco observaciones posteriores y quedó fuera. La mejor operación fue +183,71 pb y la peor −115,86 pb.

## Estabilidad temporal de la reserva

| Año | N | Media | Mediana | Positivas |
|---:|---:|---:|---:|---:|
| 2023 | 5 | +49,87 pb | +46,37 pb | 80,0 % |
| 2024 | 8 | +14,53 pb | +45,42 pb | 62,5 % |
| 2025 | 8 | +22,21 pb | −22,29 pb | 37,5 % |
| 2026 | 7 | +28,41 pb | +23,45 pb | 57,1 % |

## Lectura descriptiva completa

Al unir desarrollo y reserva existen 94 operaciones completas. La media es +22,92 pb, la mediana +26,34 pb y el 57,4 % resulta positivo. Su intervalo descriptivo es +1,05 a +45,27 pb.

Este resultado conjunto no sustituye la validación. El modelo y el horizonte fueron seleccionados con desarrollo, por lo que el criterio se juzga exclusivamente sobre la reserva.

## Qué falta

- Seguimiento prospectivo de futuras reuniones sin modificar la regla.
- Fuente gratuita o costeable que permita calcular el factor al terminar cada reunión.
- Repetición con precios bid/ask del broker, financiación y deslizamiento.
- Verificación de diferencias entre la cotización H.10 del mediodía y una entrada ejecutable.

Hasta completar esos pasos, la app no debe emitir probabilidades ni operaciones activas basadas en M01-C.

## Archivos usados

- `USMPD.xlsx` — SHA-256 `5feac163a18b67d403b65007df31ee17d4e99c5d05d823f828908bb74b265bae`
- `DEXUSEU.csv` — SHA-256 `c178d1fa43d2a7bf26d41326b1ec15f23d8232d42dbd9895299c77bd3c5df66a`
