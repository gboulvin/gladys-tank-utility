# Tank Utility

Integración de Tank Utility para Gladys Assistant: el nivel de sus depósitos de propano, leído desde la nube de Tank Utility.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Tank Utility** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e introduzca el usuario (correo) y la contraseña de su cuenta de Tank Utility. Opcionalmente ajuste el umbral de nivel bajo (20 % por defecto) y el intervalo de actualización (una hora por defecto; los sensores informan varias veces al día). Guarde y use **Probar la conexión**: la integración indica cuántos depósitos ha encontrado.

## Uso

Abra la pestaña **Descubrimiento** y añada sus depósitos: cada uno tiene un **Nivel** (%) y una **Temperatura** (la nube da °F, Gladys la convierte). El historial se conserva para los gráficos. La integración necesita Internet: usa solo la nube de Tank Utility.

## Escenas y paneles

- **Disparador «Nivel de depósito bajo»**: se activa una vez cuando un depósito baja del umbral (no en cada actualización ni en la primera lectura tras un reinicio). Variables: nivel, nombre del depósito. Se puede filtrar por depósito.
- **Acción «Actualizar los niveles de los depósitos»**: lee la nube ahora. Salidas: número de depósitos, nivel más bajo (-1 si se desconoce).
- **Widget «Depósitos de propano»**: un indicador en directo por depósito (rojo bajo el umbral) y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tank-utility/issues).
