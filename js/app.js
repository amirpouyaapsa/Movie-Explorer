console.log("تست برای سایت کاوشگر فیلم")
console.log("فایل جاوااسکریپت با موفقیت به HTML وصل شد.")

const API_KEY = "";
const API_BASE_URL = "https://api.themoviedb.org/3";

async function fetchTMDB(path) {
    const url = new URL(`${API_BASE_URL}${path}`);

    url.searchParams.set("api_key", API_KEY);
    url.searchParams.set("language", "en-US");
    url.searchParams.set("page", "1");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    return response.json();
}

function prepareMovie(movie, genres) {
    const movieGenres = movie.genre_ids.map((genreId) => {
        const genre = genres.find((item) => item.id === genreId);
        return genre ? genre.name : "Unknown genre";
    });

    return {
        title: movie.title,
        genres: movieGenres,
        rating: movie.vote_average,
        posterUrl: movie.poster_path
        ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
        : "",
    };
}

function createMovieCard(movie) {
    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("img");
    poster.className = "movie-card__poster";
    poster.alt = `${movie.title} poster`;
    poster.loading = "lazy";

    if (movie.posterUrl) {
        poster.src = movie.posterUrl;
    }

    const body = document.createElement("div");
    body.className = "movie-card__body";

    const title = document.createElement("h2");
    title.className = "movie-card__title";
    title.textContent = movie.title;

    const genre = document.createElement("p");
    genre.className = "movie-card__genre";
    genre.textContent = movie.genres.join(", ");

    const footer = document.createElement("div");
    footer.className = "movie-card__footer";

    const rating = document.createElement("span");
    rating.className = "movie-card__rating";

    const star = document.createElement("img");
    star.className = "movie-card__star";
    star.src = "icon/star.svg";
    star.alt = "star";


    rating.append(star, document.createTextNode(Number(movie.rating).toFixed(1)));

    const button = document.createElement("button");
    button.className = "movie-card__button";
    button.type = "button";
    button.textContent = "Details";

    footer.append(rating, button);
    body.append(title, genre, footer);
    card.append(poster, body);

    return card;
}

function renderMovies(movies) {
    const movieGrid = document.querySelector(".movie-grid");
    movieGrid.replaceChildren();

    movies.forEach((movie) => {
        movieGrid.append(createMovieCard(movie));
    });
}

async function loadMovies() {
    try {
        const [genreData, movieData] = await Promise.all([
            fetchTMDB("/genre/movie/list"),
            fetchTMDB("/movie/popular"),
        ]);

        const heroImage = document.querySelector(".hero__image");
        const featuredMovie = movieData.results[0];
        const imagePath = featuredMovie?.backdrop_path || featuredMovie?.poster_path;

        if (imagePath) {
            heroImage.src = `https://image.tmdb.org/t/p/w1280${imagePath}`;
            heroImage.alt = `${featuredMovie.title} backdrop`;
        }

        const cardsData = movieData.results.map((movie) =>
            prepareMovie(movie, genreData.genres)
        );

        console.log("Genres:", genreData.genres);
        console.log("First raw movie:", movieData.results[0]);
        console.log("Prepared movies:", cardsData);
        renderMovies(cardsData);
    } catch (error) {
        console.error("Could not load movies:", error);
    }
}

loadMovies();