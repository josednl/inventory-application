import { getRandomMedia, searchOMDb } from '../services/omdb.js';

function getTestSearchResults() {
  return [
    {
      Title: "The Matrix",
      Year: "1999",
      imdbID: "tt0133093",
      Poster: "https://upload.wikimedia.org/wikipedia/en/c/c1/The_Matrix_Poster.jpg",
      Plot: "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers."
    },
    {
      Title: "Inception",
      Year: "2010",
      imdbID: "tt1375666",
      Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
      Plot: "A thief who steals corporate secrets through use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O."
    },
    {
      Title: "Interstellar",
      Year: "2014",
      imdbID: "tt0816692",
      Poster: "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
      Plot: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival."
    },
    {
      Title: "The Dark Knight",
      Year: "2008",
      imdbID: "tt0468569",
      Poster: "https://upload.wikimedia.org/wikipedia/en/8/8a/Dark_Knight.jpg",
      Plot: "When the menace known as the Joker emerges from his mysterious past, he wreaks havoc and chaos on the people of Gotham."
    },
    {
      Title: "Fight Club",
      Year: "1999",
      imdbID: "tt0137523",
      Poster: "https://upload.wikimedia.org/wikipedia/en/f/fc/Fight_Club_poster.jpg",
      Plot: "An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more."
    },
    {
      Title: "Pulp Fiction",
      Year: "1994",
      imdbID: "tt0110912",
      Poster: "https://upload.wikimedia.org/wikipedia/en/8/82/Pulp_Fiction_cover.jpg",
      Plot: "The lives of two mob hitmen, a boxer, a gangster's wife, and a pair of diner bandits intertwine in four tales of violence and redemption."
    },
    {
      Title: "Gladiator",
      Year: "2000",
      imdbID: "tt0172495",
      Poster: "https://upload.wikimedia.org/wikipedia/en/8/8d/Gladiator_ver1.jpg",
      Plot: "A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery."
    },
    {
      Title: "The Shawshank Redemption",
      Year: "1994",
      imdbID: "tt0111161",
      Poster: "https://upload.wikimedia.org/wikipedia/en/8/81/ShawshankRedemptionMoviePoster.jpg",
      Plot: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency."
    },
    {
      Title: "Forrest Gump",
      Year: "1994",
      imdbID: "tt0109830",
      Poster: "https://upload.wikimedia.org/wikipedia/en/6/67/Forrest_Gump_poster.jpg",
      Plot: "The presidencies of Kennedy and Johnson, the Vietnam War, and other history unfold through the perspective of an Alabama man with a low IQ."
    },
    {
      Title: "The Godfather",
      Year: "1972",
      imdbID: "tt0068646",
      Poster: "https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg",
      Plot: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son."
    },
    {
      Title: "Toy Story",
      Year: "1995",
      imdbID: "tt0114709",
      Poster: "https://upload.wikimedia.org/wikipedia/en/1/13/Toy_Story.jpg",
      Plot: "A cowboy doll feels threatened when a new space ranger toy joins the group."
    },
    {
      Title: "Finding Nemo",
      Year: "2003",
      imdbID: "tt0266543",
      Poster: "https://upload.wikimedia.org/wikipedia/en/2/29/Finding_Nemo.jpg",
      Plot: "After his son is captured, a timid clownfish sets out on a journey across the ocean to find him."
    },
    {
      Title: "Up",
      Year: "2009",
      imdbID: "tt1049413",
      Poster: "https://upload.wikimedia.org/wikipedia/en/0/05/Up_%282009_film%29.jpg",
      Plot: "An old man ties thousands of balloons to his house and flies to South America, accidentally bringing a young boy along."
    },
    {
      Title: "Frozen",
      Year: "2013",
      imdbID: "tt2294629",
      Poster: "https://upload.wikimedia.org/wikipedia/en/0/05/Frozen_%282013_film%29_poster.jpg",
      Plot: "A princess sets out to find her sister, whose icy powers have trapped their kingdom in eternal winter."
    },
    {
      Title: "Moana",
      Year: "2016",
      imdbID: "tt3521164",
      Poster: "https://upload.wikimedia.org/wikipedia/en/2/2c/Moana2016.jpg",
      Plot: "A spirited Polynesian girl sails across the ocean to save her people, guided by a demigod."
    },
    {
      Title: "Coco",
      Year: "2017",
      imdbID: "tt2380307",
      Poster: "https://upload.wikimedia.org/wikipedia/en/9/98/Coco_%282017_film%29.png",
      Plot: "A young boy journeys to the Land of the Dead to uncover his family's musical legacy."
    },
    {
      Title: "Encanto",
      Year: "2021",
      imdbID: "tt2953050",
      Poster: "https://upload.wikimedia.org/wikipedia/en/5/5f/Encanto_%282021_film%29.png",
      Plot: "In a magical Colombian family, one girl must save their miracle despite not having powers herself."
    }
  ];
}

export const getDashboard = async (req, res, next) => {
	try {
		// const randomPopular = await getRandomMedia(10);

		// const shuffle = (arr) => arr.sort(() => 0.5 - Math.random());

		res.render('dashboard', {
			// random: shuffle(randomPopular),
            random: getTestSearchResults(),
		});
	} catch (error) {
		console.error('Error rendering dashboard:', error.message);
		next(error);
	}
};

export const getSearchResults = async (req, res, next) => {
    const query = req.query.query;
    if (!query) {
        return res.redirect('/dashboard');
    }

    try {
        const searchResults = await searchOMDb(query);
        res.render('search-results', {
            query: query,
            results: searchResults,
        });
    } catch (error) {
        console.error('Error performing search:', error.message);
        return next(error);
    }
};
