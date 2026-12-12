// Registro de novedades que se muestra al entrar al panel.
//
// Para publicar una actualización nueva:
// 1. Agregá una entrada al principio de UPDATES con una `version` única.
// 2. Actualizá VERSIONS.md con el mismo resumen para los desarrolladores.
//
// Al entrar, el panel muestra solo la última entrada; al abrir “Novedades” o
// “Ver Novedades” muestra todas, separadas por versión. Avisa con “Nuevo”
// mientras el usuario no haya visto la más reciente. Lo visto se guarda en
// localStorage por usuario.
export const UPDATES = [
  {
    version: 'v1.8',
    date: 'Diciembre 2026',
    title: 'Tu primera tienda empieza gratis',
    items: [
      'Al crear tu cuenta, tu tienda arranca con el primer mes gratis: entrás directo al panel, sin comprobante ni espera de activación.',
      'Los campos de contraseña del login y del registro ahora tienen un ojo para mostrar u ocultar lo que escribís.',
    ],
  },
  {
    version: 'v1.7',
    date: 'Noviembre 2026',
    title: 'Tus tiendas públicas pueden aparecer en Google',
    items: [
      'Google puede recorrer las tiendas públicas; el panel de administración queda excluido del rastreo.',
      'Solicitamos a rastreadores conocidos de inteligencia artificial que no recorran el sitio. Estas reglas son voluntarias y no impiden el acceso público.',
      'Actualizamos el acuerdo de uso a v5 para explicar cómo se rastrea el contenido público.',
    ],
  },
  {
    version: 'v1.6',
    date: 'Noviembre 2026',
    title: 'Nuevas paletas para tu tienda',
    items: [
      'Elegí la nueva paleta Turquesa para darle a tu tienda un estilo fresco y luminoso.',
      'También podés usar Negro y amarillo, una combinación oscura con acentos amarillos.',
    ],
  },
  {
    version: 'v1.5',
    date: 'Noviembre 2026',
    title: 'Tu cuenta y tus datos, más claros',
    items: [
      'Antes de entrar al panel, revisá el acuerdo de uso y tratamiento de datos de LibreDrop.',
      'La aceptación queda guardada en tu cuenta; si el acuerdo cambia, te pediremos revisarlo de nuevo.',
      'Al enviar un comprobante de suscripción, aparece una transición con el logo de LibreDrop.',
    ],
  },
  {
    version: 'v1.4',
    date: 'Noviembre 2026',
    title: 'Recibí pedidos desde tu tienda',
    items: [
      'Tus clientes pueden agregar productos a un carrito y completar sus datos antes de hacer el pedido.',
      'El pedido queda registrado con sus productos, cantidades, precios, datos del cliente y notas.',
      'Después de confirmar, el cliente puede continuar por el canal de compra configurado y compartir el mensaje preparado.',
      'En el panel ya podés revisar tus pedidos, desplegar sus detalles y actualizar su estado.',
    ],
  },
  {
    version: 'v1.3',
    date: 'Noviembre 2026',
    title: 'Una tienda pública con más estilo',
    items: [
      'La tienda ahora tiene una portada de ancho completo con el logo, una bienvenida y un carrusel principal.',
      'La portada prioriza productos de temporada, luego ofertas y después productos destacados.',
      'Las otras colecciones aparecen en filas desplazables con controles para recorrerlas y verlas todas.',
      'Agregamos navegación principal con búsqueda y menú hamburguesa en teléfonos; los filtros de productos siguen disponibles debajo.',
      'Al abrir la búsqueda, el navbar permanece en su posición y el campo no mueve la página.',
      'El diseño usa la paleta de cada tienda, con transiciones al entrar y al cambiar productos del carrusel.',
      'Se mantienen los botones de compra configurados por la tienda, sin agregar carrito.',
      'El acceso ofrece una bienvenida y el registro guía en tres pasos: datos personales y correo, nombre de usuario y contraseña.',
      'Después de enviar un comprobante se abre WhatsApp con un mensaje preparado; al comprobar la activación, aparece el saludo antes del panel.',
    ],
  },
  {
    version: 'v1.2',
    date: 'Noviembre 2026',
    title: 'Ofertas más simples',
    items: [
      'Ingresá el precio normal y el porcentaje de descuento; el precio rebajado se calcula automáticamente.',
      'Si no ingresás un precio normal, tus clientes solo verán el porcentaje de descuento.',
      'El campo de precio de oferta ya no aparece al crear o editar productos.',
    ],
  },
  {
    version: 'v1.1',
    date: 'Noviembre 2026',
    title: 'Temporada, ofertas y destacados',
    items: [
      'Elegí qué productos destacar y asignalos a una categoría de temporada, como Navidad o Día de la Madre.',
      'Tu tienda muestra hasta tres carruseles de fotos: Productos de temporada, Ofertas y Productos destacados.',
      'Cada carrusel aparece solo si su colección tiene al menos tres productos con foto; con uno o dos, queda disponible el filtro.',
      'Los carruseles muestran tres fotos por tanda y repiten productos para completar la última tanda si hace falta.',
      'Debajo de cada carrusel hay un botón para ver esa colección completa: “Ver ofertas”, “Ver productos de temporada” o “Ver productos destacados”.',
      'La barra de categorías suma los filtros Ofertas, Temporada y Destacados, con la cantidad de productos de cada uno.',
      'Al entrar en Temporada, podés filtrar por sus subcategorías debajo del buscador.',
      'Las ofertas vuelven a usar el precio de oferta y, si cargás un precio normal, el descuento se calcula solo.',
      'Programá cuándo termina una oferta: la tienda muestra cuánto falta y la retira automáticamente al vencer.',
    ],
  },
  {
    version: 'v1',
    date: 'Noviembre 2026',
    title: 'Más imágenes y ofertas en tu tienda',
    items: [
      'Ahora podés subir hasta 5 fotos por producto desde Catálogo.',
      'La primera foto es la portada y las demás aparecen en la ventana de detalles.',
      'En la tienda pública agregamos “Ver detalles…” debajo de la descripción, antes de los botones de compra.',
      'Desde esa ventana tus clientes pueden ver todas las fotos y elegir cuál quieren ver.',
      'Agregá una oferta ingresando un descuento entero entre 1% y 99%.',
      'Con precio normal, mostramos el precio original y calculamos el precio con descuento; sin precio, mostramos solo el porcentaje.',
      'La tienda destaca ofertas con un carrusel de fotos y el botón “Ver ofertas” filtra todos los productos rebajados.',
      'El título del carrusel usa el texto de ofertas configurado para tu tienda y las fotos avanzan automáticamente.',
      'Personalizá el título del carrusel desde Tiendas → Editar.',
      'Buscá productos por nombre, marca o descripción desde Catálogo en el panel.',
    ],
  },
  {
    version: 'v0.10',
    date: 'Noviembre 2026',
    title: 'Ofertas en tu tienda',
    items: [
      'Agregá un precio de oferta a tus productos desde Catálogo.',
      'Si un producto no tiene precio normal, podés indicar el porcentaje de descuento manualmente.',
      'La tienda pública muestra el precio anterior tachado (si existe) y la etiqueta “Descuento del: N%”.',
      'Nuevo filtro “Ofertas” para que tus clientes vean solo los productos rebajados.',
      'Esta ventana ahora muestra también las versiones anteriores, separadas por número.',
    ],
  },
  {
    version: 'v0.9',
    date: 'Noviembre 2026',
    title: 'Texto de los botones de compra',
    items: [
      'Ahora podés personalizar el texto de los botones de compra de tu tienda.',
      'Elegí por ejemplo “Pedir por” o “Comprar por”: se usa en WhatsApp, Instagram, Facebook y TikTok.',
      'Si lo dejás vacío, tus botones vuelven a decir “Comprar por”.',
    ],
  },
  {
    version: 'v0.8',
    date: 'Noviembre 2026',
    title: 'Novedades del panel',
    items: [
      'Ahora vas a ver este resumen cada vez que haya una actualización nueva.',
      'Agregá la marca de tus productos y editá todos sus datos.',
      'Los productos sin precio ya no muestran Q 0.00.',
      'En Instagram, Facebook y TikTok podés copiar el pedido y pegarlo en el chat.',
    ],
  },
]

export const LATEST_UPDATE = UPDATES[0] || null

// Documentación completa de versiones publicada en GitHub.
export const VERSIONS_URL = 'https://github.com/LibreLabs502/LibreDrop/blob/main/VERSIONS.md'

const seenKey = (user) => `libredrop_updates_seen:${user?.id ?? user?.username ?? 'anon'}`

export const hasSeenLatestUpdate = (user) => {
  if (!LATEST_UPDATE) return true
  try {
    return localStorage.getItem(seenKey(user)) === LATEST_UPDATE.version
  } catch {
    // Si el navegador bloquea localStorage, mostramos las novedades igual.
    return false
  }
}

export const markLatestUpdateSeen = (user) => {
  if (!LATEST_UPDATE) return
  try {
    localStorage.setItem(seenKey(user), LATEST_UPDATE.version)
  } catch {
    // Sin localStorage no hay forma de recordarlo; no es un error fatal.
  }
}
