// Catálogo de estados de ánimo y regiones para los mixes del inicio.
// Navidrome no guarda "ánimo" ni "región", así que se deducen del GÉNERO de cada canción: cada entrada
// lista palabras clave que se buscan dentro de los géneros que de verdad existen en la biblioteca.
// Un mix solo aparece si la biblioteca tiene al menos un género que coincida.
// Para agregar uno nuevo basta con sumar una línea a MOODS o REGIONS.

export const MOODS = [
  { id: 'relax', label: 'Tranquilo', description: 'Para bajar el ritmo', keywords: ['ambient', 'chill', 'lounge', 'downtempo', 'new age', 'acoustic', 'bossa', 'lo-fi', 'lofi', 'easy listening', 'soft'] },
  { id: 'energy', label: 'Con energía', description: 'Para activarte', keywords: ['rock', 'punk', 'metal', 'hardcore', 'techno', 'house', 'trance', 'drum and bass', 'dance', 'electro'] },
  { id: 'happy', label: 'Alegre', description: 'Buen humor garantizado', keywords: ['pop', 'disco', 'funk', 'reggae', 'ska', 'samba', 'salsa', 'party', 'swing'] },
  { id: 'melancholy', label: 'Melancólico', description: 'Para sentir un poco más', keywords: ['blues', 'ballad', 'balada', 'sad', 'folk', 'singer-songwriter', 'slowcore', 'shoegaze', 'emo', 'soul'] },
  { id: 'focus', label: 'Concentración', description: 'Sin letras que distraigan', keywords: ['classical', 'clasica', 'instrumental', 'piano', 'post-rock', 'jazz', 'soundtrack', 'score', 'ambient'] },
  { id: 'romantic', label: 'Romántico', description: 'Para dos', keywords: ['romantic', 'romantica', 'bolero', 'balada', 'ballad', 'r&b', 'rnb', 'soul', 'love'] },
  { id: 'party', label: 'Fiesta', description: 'Para bailar', keywords: ['reggaeton', 'dance', 'electro', 'house', 'latin', 'cumbia', 'salsa', 'merengue', 'disco', 'club', 'bachata'] },
];

export const REGIONS = [
  { id: 'latin-america', label: 'Latinoamérica', description: 'Ritmos del continente', keywords: ['latin', 'latino', 'salsa', 'reggaeton', 'bachata', 'cumbia', 'merengue', 'bolero', 'tango', 'bossa', 'samba', 'mpb', 'mariachi', 'ranchera', 'norteno', 'vallenato', 'tropical'] },
  { id: 'caribbean', label: 'Caribe', description: 'Sol, reggae y más', keywords: ['reggae', 'dancehall', 'ska', 'soca', 'calypso', 'dub', 'rocksteady'] },
  { id: 'usa', label: 'Estados Unidos', description: 'Del country al hip-hop', keywords: ['country', 'blues', 'bluegrass', 'americana', 'gospel', 'motown', 'hip hop', 'hip-hop', 'rap'] },
  { id: 'europe', label: 'Europa', description: 'Del fado al eurodance', keywords: ['flamenco', 'fado', 'chanson', 'schlager', 'eurodance', 'italo', 'celtic', 'polka', 'europop', 'french', 'german', 'italian'] },
  { id: 'asia', label: 'Asia', description: 'Pop y tradición asiática', keywords: ['k-pop', 'kpop', 'j-pop', 'jpop', 'j-rock', 'city pop', 'c-pop', 'anime', 'bollywood', 'indian', 'enka', 'mandopop', 'cantopop', 'asian'] },
  { id: 'africa-middle-east', label: 'África y Medio Oriente', description: 'Ritmos del desierto y la sabana', keywords: ['afrobeat', 'afropop', 'afro', 'highlife', 'soukous', 'african', 'arabic', 'arab', 'rai', 'gnawa', 'desert blues'] },
];

const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// Géneros de la biblioteca (nombres) que coinciden con alguna palabra clave
export const matchGenreNames = (genreNames, keywords) => {
  const wanted = keywords.map(normalize);
  return genreNames.filter((name) => {
    const normalized = normalize(name);
    return wanted.some((keyword) => normalized.includes(keyword));
  });
};

// 1990 → "Años 90", 2010 → "Años 2010"
export const decadeLabel = (decade) => (decade < 2000 ? `Años ${String(decade).slice(2)}` : `Años ${decade}`);
