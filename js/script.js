 /*Intro form, for users to input their preferences of musics and artists,  
 this should be one time and use stored user data to make sure its not an every time step*/

 const homepage = document.getElementById('home-page');
 const preferencesForm = document.getElementById('preferences-form');

 const featuredSongs = document.getElementById('featured-songs');
 const searchForm = document.getElementById('search-form');
 const searchInput = document.getElementById('search-input');
 const searchResults = document.getElementById('search-results');
 const savedSongsContainer = document.getElementById('songs-container');

 /*Keep track of saved songs, the featured song, and the current player during this page session */
 const savedSongs = [];
 let featuredSongIndex = 0;
 let currentPlayer = null;

 /*Create text and buttons that can be reused on each song card */
 function createTextElement(tag, className, text) {
     const element = document.createElement(tag);
     element.className = className;
     element.textContent = text;
     return element;
 }

 function makeActionButton(action, songId, label) {
     const button = document.createElement("button");
     button.type = "button";
     button.dataset.action = action;
     button.dataset.songId = String(songId);
     button.textContent = label;

     if (action === "next-song") {
         button.className = "pass-button";
     } else if (action === "remove-song") {
         button.className = "remove-button";
     } else {
         button.className = "accept-button";
     }

     return button;
 }

 /*Song class stores the song details and checks whether a song matches a search */
 class Song {
     constructor(song) {
         this.id = song.id;
         this.title = song.title;
         this.artist = song.artist;
         this.genre = song.genre;
         this.description = song.description;
         this.mood = song.mood;
         this.artwork = song.artwork;
         this.previewUrl = song.previewUrl;
         this.audio = song.audio;
         this.trackId = song.trackId;
         this.trackUrl = song.trackUrl;
         this.altText = song.altText;
     }

     matchesSearch(query) {
         return this.title.toLowerCase().includes(query) ||
             this.artist.toLowerCase().includes(query) ||
             this.genre.toLowerCase().includes(query);
     }
 }

 const songCatalog = songs.map(function(song) {
     return new Song(song);
 });

 /*Choose a random song from the songs still available in the catalog */
 function chooseRandomSongIndex() {
     return Math.floor(Math.random() * songCatalog.length);
 }

 featuredSongIndex = chooseRandomSongIndex();

 /*Build a song card with artwork, details, a preview player, and buttons for its current view */
 function makeSongCard(song, mode) {
     const card = document.createElement("article");
     card.className = `song-card track-card ${mode}-track`;
     card.dataset.songId = String(song.id);

     const artwork = document.createElement("img");
     artwork.className = "song-artwork";
     artwork.src = song.artwork;
     artwork.alt = song.altText;
     artwork.loading = mode === "featured" ? "eager" : "lazy";
     card.append(artwork);

     const details = document.createElement("div");
     details.className = "track-details";
     details.append(createTextElement("h2", "track-title", song.title));
     details.append(createTextElement("p", "track-artist", song.artist));
     details.append(createTextElement("p", "track-genre", song.genre));
     if (song.description) {
         details.append(createTextElement("p", "track-description", song.description));
     }
     card.append(details);

     const audio = document.createElement("audio");
     audio.className = "track-player";
     audio.controls = true;
     audio.preload = "none";
     audio.src = song.previewUrl || song.audio;
     audio.setAttribute("aria-label", `Preview ${song.title} by ${song.artist}`);
     /*Pause the previous player when another song starts */
     audio.addEventListener("play", function() {
         if (currentPlayer && currentPlayer !== audio) {
             currentPlayer.pause();
         }
         currentPlayer = audio;
     });
     audio.addEventListener("error", function() {
         let message = "This Apple preview could not be loaded.";
         if (!audio.canPlayType('audio/mp4; codecs="mp4a.40.2"')) {
             message = "This browser cannot decode Apple AAC/M4A previews. Try opening the page in Safari.";
         }
         card.append(createTextElement("p", "preview-error", message));
     }, {
         once: true
     });
     card.append(audio);

     const actions = document.createElement("div");
     actions.className = "track-actions";
     if (mode === "featured") {
         actions.append(makeActionButton("next-song", song.id, "Pass"));
     }

     if (mode === "saved") {
         actions.append(makeActionButton("remove-song", song.id, "Remove"));
     } else {
         actions.append(makeActionButton("save-song", song.id, "Add to collection"));
     }
     card.append(actions);

     return card;
 }



 /*Find New Sounds where users can explore new music displaying 
    the song title, artist, genres,  short descriptionand mood, with two buttons for pass or accept, 
    if passed delete from potential songs, and if passed add to saved songs */
 /*Stop a preview before removing its card from the page */
 function clearSongView(container) {
     if (currentPlayer && container.contains(currentPlayer)) {
         currentPlayer.pause();
         currentPlayer = null;
     }
     container.replaceChildren();
 }

 function renderFeaturedSong() {
     clearSongView(featuredSongs);
     if (songCatalog.length === 0) {
         featuredSongs.append(createTextElement("p", "empty-state", "No songs with previews are available."));
         return;
     }
     featuredSongs.append(makeSongCard(songCatalog[featuredSongIndex], "featured"));
 }

 /*Search songs or artists and a filter tab to switch through genres, keywords should narrow the search, 
    below should be songs with the title, aritst, genre and a view detail button */
 function getMatchingSongs(term) {
     const query = term.trim().toLowerCase();
     return songCatalog.filter(function(song) {
         return song.matchesSearch(query);
     });
 }

 function renderSearchResults() {
     const matches = getMatchingSongs(searchInput.value);
     clearSongView(searchResults);

     if (matches.length === 0) {
         searchResults.append(createTextElement("p", "empty-state", "No songs match your search."));
         return;
     }
     /*Only show the first six matching songs */
     matches.slice(0, 6).forEach(function(song) {
         searchResults.append(makeSongCard(song, "search"));
     });
 }

 /*My Collection, displating saved records, and an option to remove songs from the collection */
 function renderSavedSongs() {
     clearSongView(savedSongsContainer);

     if (savedSongs.length === 0) {
         savedSongsContainer.append(createTextElement("p", "empty-state", "Your collection is empty. Add a song to save it here."));
         return;
     }
     savedSongs.forEach(function(song) {
         savedSongsContainer.append(makeSongCard(song, "saved"));
     });
 }

 function refreshSongViews() {
     renderFeaturedSong();
     renderSearchResults();
     renderSavedSongs();
 }

 /*Handle passing, saving, and removing songs, then update the song views */
 function handleSongAction(event) {
     const button = event.target.closest("button[data-action]");
     if (!button) {
         return;
     }

     const songId = Number(button.dataset.songId);
     if (button.dataset.action === "remove-song") {
         const savedIndex = savedSongs.findIndex(function(song) {
             return song.id === songId;
         });
         if (savedIndex === -1) {
             console.error("Could not find saved song:", songId);
             return;
         }
         savedSongs.splice(savedIndex, 1);
     } else if (button.dataset.action === "next-song" || button.dataset.action === "save-song") {
         const songIndex = songCatalog.findIndex(function(song) {
             return song.id === songId;
         });
         if (songIndex === -1) {
             console.error("Could not find song for action:", songId);
             return;
         }

         if (button.dataset.action === "save-song") {
             savedSongs.push(songCatalog[songIndex]);
         }
         songCatalog.splice(songIndex, 1);
         /*Keep the current featured song unless it was the one removed */
         if (songIndex < featuredSongIndex) {
             featuredSongIndex--;
         } else if (songIndex === featuredSongIndex) {
             featuredSongIndex = chooseRandomSongIndex();
         }
     } else {
         console.error("Unknown song action:", button.dataset.action);
         return;
     }
     refreshSongViews();
 }

 preferencesForm.addEventListener("submit", function(event) {
     event.preventDefault(); // Prevents page reload
     const formData = new FormData(preferencesForm);
     // .getAll() grabs every checked value matching the 'name' attribute
     const userPreferences = {
         genres: formData.getAll('music-preferences'),
         artists: formData.getAll('artist-preferences'),
         moods: formData.getAll('mood-preferences')
     };
     console.log(userPreferences);
     // Example output: 
     // { genres: ["Dance", "Pop"], artists: ["Bruno Mars"], moods: ["Energetic"] }
     preferencesForm.hidden = true;
     homepage.hidden = false;
 });

 /*Nav Bar with Name of the Website, and then the Discover Button, Browse Crates, and Profile */
 /* Home Page, everything should be surface level before you have to click the actual screen to keep going*/

 /*Update search results as the user types or submits the search form */
 searchForm.addEventListener("submit", function(event) {
     event.preventDefault();
     renderSearchResults();
 });
 searchInput.addEventListener("input", renderSearchResults);
 document.addEventListener("click", handleSongAction);

 window.songApp = {
     getMatchingSongs: getMatchingSongs,
     getCatalog: function() {
         return songCatalog;
     }
 };

 refreshSongViews();