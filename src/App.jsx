import React, { useState, useEffect, useRef } from 'react';
import {
  Home,
  Search,
  User,
  Heart,
  ListMusic,
  Clock,
  Settings,
  LogOut,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  Music,
  Mic,
  Zap,
  ArrowLeft,
  MoreVertical,
  Menu,
  Sparkles,
  X,
  Plus,
  Save,
  UserPlus,
  Grid,
} from 'lucide-react';

/**
 * CONFIGURAÇÃO GEMINI API
 */
const getApiKey = () => localStorage.getItem('gemini_api_key') || '';

const callGemini = async (prompt) => {
  const apiKey = getApiKey();

  if (!apiKey) {
    console.log('Simulando Gemini (Sem Key) com prompt:', prompt);
    await new Promise((r) => setTimeout(r, 1500));

    if (prompt.includes('batida')) {
      return JSON.stringify({
        strumming: '↓ ↓ ↑ ↑ ↓ ↑',
        tip: 'Mantenha o pulso solto! Essa música pede leveza na mão direita.',
      });
    }
    if (prompt.includes('IDs das músicas')) {
      return JSON.stringify([1, 2, 4]);
    }
    return 'Resposta simulada da IA.';
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  } catch (error) {
    console.error('Erro na API Gemini:', error);
    return null;
  }
};

/**
 * MOCK DATA & UTILS
 */

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const transposeChord = (chord, semiTones) => {
  if (!chord) return '';
  const root = chord.match(/[A-G][#b]?/g)?.[0];
  if (!root) return chord;
  let index = NOTES.indexOf(root);
  if (index === -1) return chord;
  let newIndex = (index + semiTones) % 12;
  if (newIndex < 0) newIndex += 12;
  return chord.replace(root, NOTES[newIndex]);
};

const INITIAL_DB = {
  users: {
    id: 1,
    name: 'Usuário Teste',
    email: 'teste@cifra.com',
    favorites: [1, 3],
    history: [1, 2, 4],
    playlists: [
      { id: 101, title: 'Modão Sertanejo', songCount: 45, songs: [] },
      { id: 102, title: 'Rock Clássico', songCount: 12, songs: [] },
      { id: 103, title: 'Louvor & Adoração', songCount: 28, songs: [] },
      { id: 104, title: 'Luau na Praia', songCount: 15, songs: [] },
      { id: 105, title: 'MPB Relax', songCount: 8, songs: [] },
    ],
  },
  songs: [
    {
      id: 1,
      title: 'Enquanto o Sol Brilhar',
      artist: 'Matogrosso & Mathias',
      bpm: 109,
      genre: 'Sertanejo',
      lyrics: [
        { type: 'text', content: 'Intro: [G] [Em] [D] [C] [D]' },
        { type: 'space' },
        {
          type: 'line',
          chords: '      G                  Em',
          text: 'Uma estrela ainda brilha em nosso olhar',
        },
        {
          type: 'line',
          chords: '      C                  D',
          text: 'Nosso beijo ainda tem sabor de mel',
        },
        {
          type: 'line',
          chords: '      G                  Em',
          text: 'Eu prometo nunca te deixar',
        },
        {
          type: 'line',
          chords: '      C            D      G',
          text: 'Enquanto o sol brilhar no céu',
        },
      ],
      chordsUsed: ['G', 'Em', 'D', 'C'],
    },
    {
      id: 2,
      title: 'Tempo Perdido',
      artist: 'Legião Urbana',
      bpm: 130,
      genre: 'Rock Nacional',
      lyrics: [
        { type: 'text', content: 'Intro: [C] [Am] [Bm] [Em]' },
        { type: 'space' },
        {
          type: 'line',
          chords: 'C           Am',
          text: 'Todos os dias quando acordo',
        },
        {
          type: 'line',
          chords: 'Bm                  Em',
          text: 'Não tenho mais o tempo que passou',
        },
      ],
      chordsUsed: ['C', 'Am', 'Bm', 'Em'],
    },
    {
      id: 3,
      title: 'Anna Júlia',
      artist: 'Los Hermanos',
      bpm: 150,
      genre: 'Pop Rock',
      lyrics: [
        { type: 'text', content: 'Intro: [C] [Am] [F] [G]' },
        {
          type: 'line',
          chords: 'C           Am',
          text: 'Quem te vê passar assim por mim',
        },
        {
          type: 'line',
          chords: 'F           G',
          text: 'Não sabe o que é sofrer',
        },
      ],
      chordsUsed: ['C', 'Am', 'F', 'G'],
    },
    {
      id: 4,
      title: 'Ai, Se Eu Te Pego',
      artist: 'Michel Teló',
      bpm: 120,
      genre: 'Sertanejo Universitário',
      lyrics: [
        { type: 'text', content: 'Nossa, nossa...' },
        { type: 'line', chords: 'B           F#', text: 'Assim você me mata' },
        {
          type: 'line',
          chords: 'E           F#',
          text: 'Ai se eu te pego, ai ai se eu te pego',
        },
      ],
      chordsUsed: ['B', 'F#', 'E'],
    },
  ],
};

/**
 * COMPONENTES UI - Mobile First
 */

const SongCard = ({ song, onClick, subtitle = null }) => (
  <div
    onClick={() => onClick(song)}
    className="flex items-center p-3 bg-white rounded-2xl shadow-sm active:bg-gray-50 cursor-pointer border border-gray-100 touch-manipulation gap-3"
  >
    <div className="h-12 w-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 flex-shrink-0">
      <Music size={20} />
    </div>
    <div className="flex-1 min-w-0">
      <h3 className="font-bold text-gray-900 text-base leading-tight truncate">{song.title}</h3>
      <p className="text-xs text-gray-500 truncate">
        {subtitle || song.artist}
      </p>
    </div>
    <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 flex-shrink-0">
      <Play size={16} fill="currentColor" />
    </div>
  </div>
);

const PlaylistCard = ({ playlist }) => (
  <div className="flex flex-col p-2.5 bg-white rounded-xl border border-gray-100 shadow-sm h-20 justify-between active:bg-gray-50 transition-colors">
    <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 flex-shrink-0">
      <ListMusic size={14} />
    </div>
    <div className="min-w-0">
      <h3 className="font-bold text-gray-800 text-xs line-clamp-1 mb-0.5">
        {playlist.title}
      </h3>
      <span className="text-[10px] text-gray-400 font-medium">
        {playlist.songCount} músicas
      </span>
    </div>
  </div>
);

const ChordDiagram = ({ chord }) => (
  <div className="flex flex-col items-center justify-center p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
    <div className="w-12 h-14 border border-gray-800 bg-white relative rounded-sm grid grid-cols-3 grid-rows-4 gap-0">
      <div className="absolute top-[-8px] left-0 w-full text-[8px] text-center font-bold tracking-widest text-gray-400">
        x o o o x
      </div>
      <div className="col-start-1 row-start-1 border-r border-b border-gray-300"></div>
      <div className="col-start-2 row-start-1 border-r border-b border-gray-300"></div>
      <div className="col-start-3 row-start-1 border-b border-gray-300"></div>
      <div className="absolute bg-black rounded-full w-2 h-2 top-2 left-1.5 shadow-sm"></div>
      <div className="absolute bg-black rounded-full w-2 h-2 top-7 right-1.5 shadow-sm"></div>
    </div>
    <span className="text-base font-bold mt-2 text-orange-600">{chord}</span>
  </div>
);

const AiCoachModal = ({ isOpen, onClose, data, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-5 relative animate-in slide-in-from-bottom duration-300">
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4"></div>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1"
        >
          <X size={22} />
        </button>

        <div className="flex items-center gap-2.5 mb-5 text-purple-600">
          <div className="p-1.5 bg-purple-100 rounded-lg flex-shrink-0">
            <Sparkles size={20} fill="currentColor" />
          </div>
          <h2 className="text-lg font-bold">Coach IA</h2>
        </div>

        {isLoading ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-9 h-9 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-500 text-xs animate-pulse font-medium">
              Analisando harmonia e ritmo...
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-4 rounded-2xl border border-purple-100 text-center">
              <h3 className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-2">
                Sugestão de Batida
              </h3>
              <p className="text-2xl font-black text-gray-800 tracking-widest leading-none break-all">
                {data?.strumming || '? ? ?'}
              </p>
            </div>
            <div className="bg-gray-50 p-3.5 rounded-2xl">
              <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Dica de Performance
              </h3>
              <p className="text-gray-700 text-xs leading-relaxed">
                "{data?.tip || 'Sem dicas no momento.'}"
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-full py-3.5 bg-gray-900 text-white rounded-xl font-bold text-base active:scale-95 transition-transform"
            >
              Entendido
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const CreatePlaylistModal = ({ isOpen, onClose, onCreate }) => {
  const [title, setTitle] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onCreate({
      id: Date.now(),
      title: title,
      songCount: 0,
      songs: [],
    });
    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-5 animate-in slide-in-from-bottom">
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4"></div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-900">Nova Playlist</h2>
          <button onClick={onClose} className="text-gray-400 p-1">
            <X size={22} />
          </button>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nome da Playlist..."
          className="w-full p-3.5 mb-3 bg-gray-50 rounded-xl border-2 border-transparent focus:border-orange-500 focus:bg-white outline-none font-bold text-base"
          autoFocus
        />

        <button
          onClick={handleSubmit}
          className="w-full py-3.5 bg-orange-500 text-white rounded-xl font-bold text-base shadow-lg shadow-orange-200 active:scale-95 transition-transform"
        >
          Criar Playlist
        </button>
      </div>
    </div>
  );
};

/**
 * PÁGINAS PRINCIPAIS
 */

const AuthScreen = ({ onAuth }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = () => {
    const user = {
      id: Date.now(),
      name: isRegister ? formData.name : 'Usuário Demo',
      email: formData.email || 'demo@cifra.com',
      favorites: [1],
      history: [2],
      playlists: INITIAL_DB.users.playlists,
    };
    onAuth(user);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-white p-6 max-w-md mx-auto">
      <div className="flex flex-col items-center mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl flex items-center justify-center mb-5 shadow-xl shadow-orange-200 rotate-3">
          <Music className="text-white" size={40} />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
          CifraClone
        </h1>
        <p className="text-gray-500 text-center text-sm max-w-[200px] leading-tight">
          Suas cifras favoritas no bolso, onde você estiver.
        </p>
      </div>

      <div className="w-full space-y-3 animate-in slide-in-from-bottom duration-500">
        {isRegister && (
          <input
            name="name"
            placeholder="Seu Nome"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-3.5 bg-gray-50 rounded-2xl border border-gray-100 focus:border-orange-500 focus:bg-white outline-none text-base font-medium transition-all"
          />
        )}
        <input
          name="email"
          placeholder="Email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full p-3.5 bg-gray-50 rounded-2xl border border-gray-100 focus:border-orange-500 focus:bg-white outline-none text-base font-medium transition-all"
        />
        <input
          name="password"
          placeholder="Senha"
          type="password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-3.5 bg-gray-50 rounded-2xl border border-gray-100 focus:border-orange-500 focus:bg-white outline-none text-base font-medium transition-all"
        />

        <button
          onClick={handleSubmit}
          className="w-full bg-gray-900 text-white font-bold py-3.5 rounded-2xl shadow-lg hover:bg-black active:scale-95 transition-all text-base mt-3"
        >
          {isRegister ? 'Cadastrar' : 'Entrar'}
        </button>

        <button
          onClick={() => setIsRegister(!isRegister)}
          className="w-full py-3 text-gray-500 font-bold hover:text-orange-500 transition-colors text-sm"
        >
          {isRegister ? 'Já tenho conta' : 'Criar conta nova'}
        </button>
      </div>
    </div>
  );
};

const HomeScreen = ({ user, onNavigate, onSongSelect, setUser }) => {
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
  const recentSongs = INITIAL_DB.songs.filter((s) =>
    user.history.includes(s.id)
  );
  const favSongs = INITIAL_DB.songs.filter((s) =>
    user.favorites.includes(s.id)
  );

  const addPlaylist = (newPlaylist) => {
    setUser((prev) => ({
      ...prev,
      playlists: [newPlaylist, ...prev.playlists],
    }));
  };

  return (
    <div className="pb-28 pt-6 px-4 max-w-full overflow-x-hidden">
      <CreatePlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        onCreate={addPlaylist}
      />

      <header className="flex justify-between items-center mb-6 gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 truncate">
            Olá, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm sm:text-base text-gray-500 font-medium">Pronto para tocar?</p>
        </div>
        <button
          onClick={() => onNavigate('profile')}
          className="p-1 rounded-full border-2 border-gray-100 shadow-sm flex-shrink-0"
        >
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
            <User size={20} />
          </div>
        </button>
      </header>

      <section className="mb-8">
        <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Clock size={18} className="text-orange-500 flex-shrink-0" />
          <span className="truncate">Tocadas Recentemente</span>
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-3 -mx-4 px-4 scrollbar-hide snap-x">
          {recentSongs.map((song) => (
            <div
              key={song.id}
              onClick={() => onSongSelect(song)}
              className="min-w-[140px] max-w-[140px] sm:min-w-[160px] sm:max-w-[160px] bg-white p-3 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-transform snap-start flex-shrink-0"
            >
              <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center mb-2 text-orange-500">
                <Play size={18} fill="currentColor" />
              </div>
              <p className="font-bold text-gray-900 text-base leading-tight mb-1 truncate">
                {song.title}
              </p>
              <p className="text-xs text-gray-500 truncate">{song.artist}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <div className="flex justify-between items-end mb-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
            <ListMusic size={18} className="text-orange-500 flex-shrink-0" />
            <span className="truncate">Suas Listas</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setIsPlaylistModalOpen(true)}
            className="flex flex-col items-center justify-center p-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 h-20 active:bg-gray-50 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center mb-1">
              <Plus size={18} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-wide">
              Nova Playlist
            </span>
          </button>

          {user.playlists.map((pl) => (
            <PlaylistCard key={pl.id} playlist={pl} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Heart size={18} className="text-red-500 flex-shrink-0" fill="currentColor" />
          <span className="truncate">Favoritas</span>
        </h2>
        <div className="space-y-2.5">
          {favSongs.map((song) => (
            <SongCard key={song.id} song={song} onClick={onSongSelect} />
          ))}
        </div>
      </section>
    </div>
  );
};

const SearchScreen = ({ onSongSelect }) => {
  const [query, setQuery] = useState('');
  const [isAiMode, setIsAiMode] = useState(false);
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!query) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const performSearch = async () => {
      setIsSearching(true);

      if (!isAiMode) {
        setTimeout(() => {
          const filtered = INITIAL_DB.songs.filter(
            (s) =>
              s.title.toLowerCase().includes(query.toLowerCase()) ||
              s.artist.toLowerCase().includes(query.toLowerCase())
          );
          setResults(filtered);
          setIsSearching(false);
        }, 300);
        return;
      }

      const songsContext = INITIAL_DB.songs.map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        genre: s.genre,
        snippet: s.lyrics
          .slice(0, 3)
          .map((l) => l.text || l.content)
          .join(' '),
      }));

      const prompt = `
        Aja como um assistente musical. Usuário buscou: "${query}".
        Músicas disponíveis: ${JSON.stringify(songsContext)}.
        Retorne array JSON de IDs que combinam. Ex: [1, 3].
      `;

      try {
        const jsonResponse = await callGemini(prompt);
        const cleanJson = jsonResponse.replace(/```json|```/g, '').trim();
        const matchedIds = JSON.parse(cleanJson);

        if (Array.isArray(matchedIds)) {
          const aiResults = INITIAL_DB.songs.filter((s) =>
            matchedIds.includes(s.id)
          );
          setResults(aiResults);
        } else {
          setResults([]);
        }
      } catch (e) {
        console.error('Falha IA', e);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(performSearch, 800);
    return () => clearTimeout(timer);
  }, [query, isAiMode]);

  return (
    <div className="pb-28 pt-6 px-4 min-h-screen bg-white max-w-full overflow-x-hidden">
      <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-5">Buscar</h1>

      <div className="sticky top-0 bg-white z-10 pb-3">
        <div className="relative mb-3">
          {isAiMode ? (
            <Sparkles
              className="absolute left-3 top-3.5 text-purple-500 animate-pulse flex-shrink-0"
              size={20}
            />
          ) : (
            <Search className="absolute left-3 top-3.5 text-gray-400 flex-shrink-0" size={20} />
          )}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAiMode
                ? 'Ex: Músicas tristes...'
                : 'Música ou Artista'
            }
            className={`w-full pl-11 pr-11 py-3 rounded-2xl border-2 text-base transition-all shadow-sm ${
              isAiMode
                ? 'border-purple-200 bg-purple-50 placeholder-purple-300 text-purple-900 focus:border-purple-500'
                : 'border-gray-100 bg-gray-50 focus:border-orange-500 focus:bg-white'
            } focus:outline-none`}
          />
          {isSearching && (
            <div className="absolute right-3 top-3.5 w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin text-gray-400"></div>
          )}
        </div>

        <button
          onClick={() => setIsAiMode(!isAiMode)}
          className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            isAiMode
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-200'
              : 'bg-white border border-gray-200 text-gray-600 active:bg-gray-50'
          }`}
        >
          <Zap size={16} className="flex-shrink-0" fill={isAiMode ? 'currentColor' : 'none'} />
          <span className="truncate">
            {isAiMode
              ? 'IA ATIVADA'
              : 'Busca com IA'}
          </span>
        </button>
      </div>

      <div className="space-y-2.5 mt-3">
        {results.length > 0 ? (
          results.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              onClick={onSongSelect}
              subtitle={isAiMode ? '✨ Sugestão Gemini' : null}
            />
          ))
        ) : query && !isSearching ? (
          <div className="text-center text-gray-400 mt-12">
            <p className="text-base font-medium">Nada encontrado.</p>
          </div>
        ) : (
          !query && (
            <div className="text-center mt-8 opacity-50 px-4">
              {isAiMode ? (
                <Sparkles size={40} className="mx-auto text-purple-300 mb-3" />
              ) : (
                <Search size={40} className="mx-auto text-gray-300 mb-3" />
              )}
              <p className="text-sm text-gray-400 font-medium">
                {isAiMode
                  ? 'Descreva o sentimento e a IA encontrará.'
                  : 'Digite para buscar músicas.'}
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

const SongDetailScreen = ({ song, onBack }) => {
  const [transpose, setTranspose] = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState(0);
  const [showTools, setShowTools] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiData, setAiData] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const scrollRef = useRef(null);

  useEffect(() => {
    let interval;
    if (scrollSpeed > 0) {
      interval = setInterval(() => {
        window.scrollBy(0, 1);
      }, 50 - scrollSpeed * 4);
    }
    return () => clearInterval(interval);
  }, [scrollSpeed]);

  const handleAiCoach = async () => {
    setIsAiModalOpen(true);
    if (aiData) return;

    setIsAiLoading(true);
    const prompt = `
      Aja como professor de violão. Música: "${song.title}" de "${song.artist}" (${song.bpm} BPM).
      Retorne JSON: { "strumming": "setas (↓↑)", "tip": "dica curta" }.
    `;

    try {
      const jsonResponse = await callGemini(prompt);
      const cleanJson = jsonResponse.replace(/```json|```/g, '').trim();
      setAiData(JSON.parse(cleanJson));
    } catch {
      setAiData({
        strumming: '↓ ↓ ↑ ↑ ↓ ↑',
        tip: 'Tente ouvir a música para pegar o ritmo.',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const currentChords = song.chordsUsed.map((c) =>
    transposeChord(c, transpose)
  );

  const getTransposedLine = (lineChords) => {
    if (!lineChords) return '';
    let newLine = lineChords;
    song.chordsUsed.forEach((original) => {
      const transposed = transposeChord(original, transpose);
      const regex = new RegExp(`\\b${original}\\b`, 'g');
      newLine = newLine.replace(regex, transposed);
    });
    return newLine;
  };

  return (
    <div className="bg-white min-h-screen pb-40 max-w-full overflow-x-hidden">
      <AiCoachModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        data={aiData}
        isLoading={isAiLoading}
      />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 px-3 py-2.5 flex items-center justify-between shadow-sm">
        <button
          onClick={onBack}
          className="p-1.5 text-gray-800 hover:bg-gray-100 rounded-full active:bg-gray-200 flex-shrink-0"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1 text-center overflow-hidden px-2 min-w-0">
          <h1 className="font-bold text-gray-900 truncate text-sm">
            {song.title}
          </h1>
          <p className="text-[10px] text-gray-500 truncate">{song.artist}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={handleAiCoach}
            className="p-1.5 text-purple-600 bg-purple-50 rounded-full border border-purple-100 active:scale-95 transition"
          >
            <Sparkles size={20} />
          </button>
          <button
            onClick={() => setShowTools(!showTools)}
            className={`p-1.5 rounded-full transition-colors ${
              showTools ? 'bg-orange-50 text-orange-600' : 'text-gray-700'
            }`}
          >
            <Settings size={24} />
          </button>
        </div>
      </header>

      {showTools && (
        <div className="bg-gray-50 border-b border-gray-200 p-4 animate-in slide-in-from-top duration-200">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase">
                Transposição
              </span>
              <span className="text-orange-600 font-black text-lg">
                {transpose > 0 ? `+${transpose}` : transpose}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => setTranspose((t) => t - 1)}
                className="h-11 rounded-xl bg-white border border-gray-200 shadow-sm font-bold text-xl text-gray-600 active:bg-gray-100"
              >
                -
              </button>
              <button
                onClick={() => setTranspose(0)}
                className="h-11 rounded-xl bg-white border border-orange-200 text-orange-600 font-bold text-xs"
              >
                Original
              </button>
              <button
                onClick={() => setTranspose((t) => t + 1)}
                className="h-11 rounded-xl bg-white border border-gray-200 shadow-sm font-bold text-xl text-gray-600 active:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 select-none" ref={scrollRef}>
        {song.lyrics.map((part, idx) => {
          if (part.type === 'space')
            return <div key={idx} className="h-6"></div>;
          if (part.type === 'text')
            return (
              <div
                key={idx}
                className="text-gray-500 mb-3 text-xs bg-gray-50 p-2.5 rounded-lg italic break-words"
              >
                {part.content}
              </div>
            );

          return (
            <div key={idx} className="mb-6 relative group overflow-x-auto">
              <div
                className="font-bold text-orange-600 whitespace-pre text-base sm:text-lg mb-1"
                style={{ fontFamily: 'monospace' }}
              >
                {getTransposedLine(part.chords)}
              </div>
              <div className="text-gray-900 whitespace-pre-wrap font-medium text-sm sm:text-base tracking-wide leading-relaxed break-words">
                {part.text}
              </div>
            </div>
          );
        })}

        <div className="mt-12 pt-6 border-t border-gray-100">
          <h3 className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider text-center">
            Acordes Usados
          </h3>
          <div className="grid grid-cols-3 gap-3 justify-items-center max-w-xs mx-auto">
            {currentChords.map((chord, i) => (
              <ChordDiagram key={i} chord={chord} />
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-4 right-4 flex flex-col items-center gap-1.5 z-30">
        {scrollSpeed > 0 && (
          <div className="bg-black/80 backdrop-blur text-white font-bold text-[10px] px-2.5 py-1 rounded-full animate-fade-in shadow-lg">
            Vel: {scrollSpeed}
          </div>
        )}
        <div className="bg-white rounded-full shadow-2xl border border-gray-100 p-1.5 flex flex-col items-center gap-0.5">
          <button
            onClick={() => setScrollSpeed((s) => Math.min(s + 1, 10))}
            className="p-2 bg-gray-50 rounded-full text-gray-600 active:bg-gray-200"
          >
            <ChevronUp size={20} />
          </button>
          <div
            className={`p-3 rounded-full transition-all active:scale-95 shadow-md ${
              scrollSpeed > 0
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-400'
            }`}
            onClick={() => setScrollSpeed((s) => (s > 0 ? 0 : 1))}
          >
            {scrollSpeed > 0 ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" className="ml-0.5" />
            )}
          </div>
          <button
            onClick={() => setScrollSpeed((s) => Math.max(s - 1, 0))}
            className="p-2 bg-gray-50 rounded-full text-gray-600 active:bg-gray-200"
          >
            <ChevronDown size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const EditProfileScreen = ({ user, onSave, onBack }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
  });

  return (
    <div className="min-h-screen bg-white pb-20 relative max-w-full overflow-x-hidden">
      <header className="flex items-center p-3 border-b border-gray-100 sticky top-0 bg-white z-10">
        <button
          onClick={onBack}
          className="p-1.5 -ml-1 mr-2 text-gray-600 active:bg-gray-100 rounded-full flex-shrink-0"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-base font-bold">Editar Perfil</h1>
      </header>

      <div className="p-5 space-y-6">
        <div className="flex justify-center">
          <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 relative ring-4 ring-white shadow-lg">
            <User size={48} />
            <div className="absolute bottom-0 right-0 bg-orange-500 p-2 rounded-full text-white border-4 border-white">
              <Settings size={14} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-900 ml-1">Nome</label>
            <input
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full p-3.5 bg-gray-50 rounded-xl border-2 border-transparent focus:border-orange-500 focus:bg-white outline-none transition font-medium text-base"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-900 ml-1">
              Email
            </label>
            <input
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full p-3.5 bg-gray-50 rounded-xl border-2 border-transparent focus:border-orange-500 focus:bg-white outline-none transition font-medium text-base"
            />
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 md:left-1/2 md:-translate-x-1/2 w-full md:max-w-md p-3 bg-white/90 backdrop-blur border-t border-gray-100 flex justify-center z-20">
        <button
          onClick={() => onSave(formData)}
          className="w-auto px-10 bg-orange-500 text-white font-bold py-3 rounded-full shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 text-base"
        >
          <Save size={18} /> Salvar
        </button>
      </div>
    </div>
  );
};

const ProfileScreen = ({ user, onLogout, onNavigate }) => {
  const [apiKey, setApiKey] = useState(getApiKey());
  const [showKey, setShowKey] = useState(false);

  const handleSaveKey = (e) => {
    const val = e.target.value;
    setApiKey(val);
    localStorage.setItem('gemini_api_key', val);
  };

  return (
    <div className="p-4 pb-28 pt-6 max-w-full overflow-x-hidden">
      <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-6">Perfil</h1>
      <div className="flex items-center gap-3 mb-6 bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
        <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 flex-shrink-0">
          <User size={28} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-gray-900 truncate">
            {user.name}
          </h2>
          <p className="text-gray-500 text-xs truncate mb-2">{user.email}</p>
          <button
            onClick={() => onNavigate('edit-profile')}
            className="text-[10px] bg-orange-50 text-orange-600 px-2.5 py-1.5 rounded-lg font-bold active:bg-orange-100 transition"
          >
            Editar perfil
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-purple-50 p-4 rounded-3xl border border-purple-100">
          <h3 className="text-xs font-bold text-purple-900 flex items-center gap-2 mb-2">
            <Zap size={16} fill="currentColor" /> Gemini API
          </h3>
          <p className="text-[10px] text-purple-600/80 mb-3 leading-relaxed">
            Chave necessária para recursos de inteligência artificial.
          </p>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={handleSaveKey}
              placeholder="Sua API Key"
              className="w-full p-2.5 pr-14 bg-white border border-purple-200 rounded-xl text-xs focus:outline-none focus:border-purple-500 shadow-sm"
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2.5 top-2.5 text-[10px] font-bold text-purple-600 uppercase"
            >
              {showKey ? 'Ocultar' : 'Ver'}
            </button>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 p-3.5 bg-white border border-red-100 rounded-2xl text-red-600 active:bg-red-50 transition font-bold text-xs"
        >
          <LogOut size={16} /> Sair da conta
        </button>
      </div>
    </div>
  );
};

const App = () => {
  const [user, setUser] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedSong, setSelectedSong] = useState(null);

  const handleAuth = (userData) => setUser(userData);
  const handleLogout = () => {
    setUser(null);
    setCurrentScreen('home');
  };

  const navigateTo = (screen) => {
    setCurrentScreen(screen);
    window.scrollTo(0, 0);
  };
  const handleSongSelect = (song) => {
    setSelectedSong(song);
    setCurrentScreen('song');
  };

  const handleUpdateProfile = (newData) => {
    setUser({ ...user, ...newData });
    navigateTo('profile');
  };

  if (!user)
    return (
      <div className="bg-gray-50 min-h-screen w-full md:max-w-md md:mx-auto md:shadow-2xl md:min-h-[800px] overflow-hidden">
        <AuthScreen onAuth={handleAuth} />
      </div>
    );

  return (
    <div className="bg-gray-50 min-h-screen w-full md:max-w-md md:mx-auto md:shadow-2xl md:min-h-[800px] relative overflow-x-hidden font-sans">
      <main className="min-h-screen">
        {currentScreen === 'home' && (
          <HomeScreen
            user={user}
            onNavigate={navigateTo}
            onSongSelect={handleSongSelect}
            setUser={setUser}
          />
        )}
        {currentScreen === 'search' && (
          <SearchScreen onSongSelect={handleSongSelect} />
        )}
        {currentScreen === 'profile' && (
          <ProfileScreen
            user={user}
            onLogout={handleLogout}
            onNavigate={navigateTo}
          />
        )}
        {currentScreen === 'song' && selectedSong && (
          <SongDetailScreen
            song={selectedSong}
            onBack={() => navigateTo('home')}
          />
        )}
        {currentScreen === 'edit-profile' && (
          <EditProfileScreen
            user={user}
            onSave={handleUpdateProfile}
            onBack={() => navigateTo('profile')}
          />
        )}
      </main>

      {/* Bottom Navigation - Só aparece nas telas principais */}
      {['home', 'search', 'profile'].includes(currentScreen) && (
        <nav className="fixed bottom-0 w-full md:max-w-md bg-white border-t border-gray-100 flex justify-around items-center py-2 px-2 z-20 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          <button
            onClick={() => navigateTo('home')}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all duration-200 ${
              currentScreen === 'home'
                ? 'text-orange-600'
                : 'text-gray-400 active:bg-gray-50'
            }`}
          >
            <Home size={28} strokeWidth={currentScreen === 'home' ? 3 : 2} />
          </button>
          <button
            onClick={() => navigateTo('search')}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all duration-200 ${
              currentScreen === 'search'
                ? 'text-orange-600'
                : 'text-gray-400 active:bg-gray-50'
            }`}
          >
            <Search
              size={28}
              strokeWidth={currentScreen === 'search' ? 3 : 2}
            />
          </button>
          <button
            onClick={() => navigateTo('profile')}
            className={`flex flex-col items-center p-3 rounded-2xl transition-all duration-200 ${
              currentScreen === 'profile'
                ? 'text-orange-600'
                : 'text-gray-400 active:bg-gray-50'
            }`}
          >
            <User size={28} strokeWidth={currentScreen === 'profile' ? 3 : 2} />
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
