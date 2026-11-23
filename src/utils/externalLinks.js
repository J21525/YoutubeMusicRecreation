const encode = encodeURIComponent;

export const buildArtistLinks = ({ name, musicBrainzId, lastFmUrl }) =>
  [
    { id: 'lastfm', label: 'Last.fm', url: lastFmUrl || `https://www.last.fm/music/${encode(name)}` },
    musicBrainzId && {
      id: 'musicbrainz',
      label: 'MusicBrainz',
      url: `https://musicbrainz.org/artist/${musicBrainzId}`,
    },
    { id: 'spotify', label: 'Spotify', url: `https://open.spotify.com/search/${encode(name)}` },
    { id: 'youtube', label: 'YouTube Music', url: `https://music.youtube.com/search?q=${encode(name)}` },
  ].filter(Boolean);

export const buildAlbumLinks = ({ name, artist, musicBrainzId }) =>
  [
    { id: 'lastfm', label: 'Last.fm', url: `https://www.last.fm/music/${encode(artist)}/${encode(name)}` },
    musicBrainzId && {
      id: 'musicbrainz',
      label: 'MusicBrainz',
      url: `https://musicbrainz.org/release/${musicBrainzId}`,
    },
    {
      id: 'spotify',
      label: 'Spotify',
      url: `https://open.spotify.com/search/${encode(`${artist} ${name}`)}`,
    },
    {
      id: 'youtube',
      label: 'YouTube Music',
      url: `https://music.youtube.com/search?q=${encode(`${artist} ${name}`)}`,
    },
  ].filter(Boolean);
