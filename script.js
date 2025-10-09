// 1. Fonction pour récupérer un Pokémon par son nom ou son ID
async function fetchPokemon(nameOrId) {
    // On appelle l’API avec le nom ou l’ID du Pokémon
    const response = await fetch("https://pokebuildapi.fr/api/v1/pokemon/" + nameOrId);

    // Si l’API ne répond pas correctement (erreur 404, etc.)
    if (!response.ok) throw new Error("Pokémon non trouvé");

    // On retourne les données JSON du Pokémon
    return response.json();
}

// 2. Fonction pour afficher un Pokémon dans la zone de détails
async function displayPokemon(pokemon) {
    // On cible la zone d’affichage
    const result_elem = document.querySelector("#result");
    result_elem.innerHTML = ""; // On efface le contenu précédent

    // --- Infos de base ---
    const idElem = document.createElement("span");
    idElem.innerText = `N°${pokemon.id}`;

    const nameElem = document.createElement("span");
    nameElem.innerText = pokemon.name;

    const imgElem = document.createElement("img");
    imgElem.setAttribute("src", pokemon.image);
    imgElem.setAttribute("alt", pokemon.name);
    imgElem.style.width = "250px";

    // On insère ces éléments dans le bloc résultat
    result_elem.appendChild(idElem);
    result_elem.appendChild(imgElem);
    result_elem.appendChild(nameElem);

    // --- Types du Pokémon ---
    const typesContainer = document.createElement("div");
    typesContainer.classList.add("types-container");

    const typesDiv = document.createElement("div");
    typesDiv.classList.add("types");

    // Pour chaque type du Pokémon (feu, eau, plante…)
    pokemon.apiTypes.forEach(typeObj => {
        const span = document.createElement("span");
        span.classList.add("type-badge");
        span.innerText = typeObj.name;

        const icon = document.createElement("img");
        icon.setAttribute("src", typeObj.image);
        icon.setAttribute("alt", typeObj.name);
        icon.classList.add("type-icon");

        span.appendChild(icon);
        typesDiv.appendChild(span);
    });


    typesContainer.appendChild(typesDiv);
    result_elem.appendChild(typesContainer);

    // --- Évolutions ---
    const evoContainer = document.querySelector(".evolution-container");
    evoContainer.innerHTML = ""; // On vide avant d’ajouter les nouvelles

    // S’il y a des évolutions
    if (pokemon.apiEvolutions && pokemon.apiEvolutions.length > 0) {
        const evoBar = document.createElement("div");
        evoBar.classList.add("evolution-bar");

        // Pour chaque évolution
        for (const evo of pokemon.apiEvolutions) {
            // On va chercher les données complètes de cette évolution
            const evoData = await fetchPokemon(evo.name);

            const evoElem = document.createElement("div");
            evoElem.classList.add("evolution-item");

            // ID de l’évolution
            const evoId = document.createElement("p");
            evoId.classList.add("evolution-id");
            evoId.innerText = `${evoData.id}`;

            // Nom de l’évolution
            const evoName = document.createElement("p");
            evoName.classList.add("evolution-name");
            evoName.innerText = evoData.name;

            // Image de l’évolution
            const evoImg = document.createElement("img");
            evoImg.classList.add("evolution-img");
            evoImg.setAttribute("src", evoData.image);
            evoImg.setAttribute("alt", evoData.name);

            // On assemble les éléments de l’évolution
            evoElem.appendChild(evoId);
            evoElem.appendChild(evoName);
            evoElem.appendChild(evoImg);

            evoBar.appendChild(evoElem);

            // Quand on clique sur l’évolution → on l’affiche à la place du Pokémon actuel
            evoElem.addEventListener("click", async () => {
                try {
                    const evoPokemon = await fetchPokemon(evoData.id);
                    await displayPokemon(evoPokemon);
                } catch (error) {
                    console.error("Erreur lors du chargement de l'évolution :", error);
                }
            });
        }

        evoContainer.appendChild(evoBar);
    }
}

// 3. Chargement initial de la liste des 100 premiers Pokémon
async function main() {
    // On récupère les 100 premiers Pokémon depuis l’API
    const response = await fetch("https://pokebuildapi.fr/api/v1/pokemon/limit/100");
    const pokemons_arr = await response.json();

    // On prend le modèle HTML (template)
    const template_pokemon = document.querySelector(".template-pokemon");
    const pokemonList_elem = document.querySelector(".pokemon-list");

    // Pour chaque Pokémon récupéré
    pokemons_arr.forEach(pokemon_api => {
        // On clone le template
        const pokemon_elem = template_pokemon.content.cloneNode(true);

        // On remplit avec les infos
        pokemon_elem.querySelector(".pokeid").innerText = pokemon_api.id;
        pokemon_elem.querySelector(".name").innerText = pokemon_api.name;
        pokemon_elem.querySelector(".image").setAttribute("src", pokemon_api.image);

        // Quand on clique sur l’image → on affiche les détails
        pokemon_elem.querySelector(".image").addEventListener("click", async () => {
            console.log("Clic sur :", pokemon_api.name);
            try {
                const pokemon = await fetchPokemon(pokemon_api.id);
                await displayPokemon(pokemon);
            } catch (error) {
                console.error("Erreur lors du chargement du Pokémon cliqué", error);
            }
        });

        // On ajoute ce Pokémon à la liste
        pokemonList_elem.appendChild(pokemon_elem);
    });
}

// 4. Gestion du formulaire de recherche
const form_elem = document.querySelector("form");
form_elem.addEventListener("submit", async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page
    const formData = new FormData(form_elem);
    const pokemonName = formData.get("poke-name"); // On récupère le nom saisi

    try {
        const pokemon = await fetchPokemon(pokemonName);
        await displayPokemon(pokemon);
    } catch (err) {
        // Si le Pokémon n’existe pas, on affiche une erreur
        const result_elem = document.querySelector("#result");
        result_elem.innerHTML = "<p>Erreur lors de la récupération du Pokémon.</p>";
    }
});

// 5. Lancer le chargement de la liste au démarrage
main();
