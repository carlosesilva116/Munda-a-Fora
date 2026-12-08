export const countries = [
  {
    id: "usa",
    name: "Estados Unidos",
    continent: "Américas",
    language: "Inglês",
    currency: "Dólar americano",
    image: require("../../assets/usa.jpg"),
    summary: "Conheça cidades, cultura e possibilidades de estudo.",
  },
  {
    id: "portugal",
    name: "Portugal",
    continent: "Europa",
    language: "Português",
    currency: "Euro",
    image: require("../../assets/portugal.jpg"),
    summary: "Explore cultura, cidades e a rotina em Portugal.",
  },
  {
    id: "paraguay",
    name: "Paraguai",
    continent: "Américas",
    language: "Espanhol e guarani",
    currency: "Guarani",
    image: require("../../assets/paraguay.jpg"),
    summary: "Descubra um destino vizinho ao Brasil.",
  },
  {
    id: "uk",
    name: "Reino Unido",
    continent: "Europa",
    language: "Inglês",
    currency: "Libra esterlina",
    image: require("../../assets/uk.jpg"),
    summary: "Conheça destinos de estudo e a cultura local.",
  },
  {
    id: "japan",
    name: "Japão",
    continent: "Ásia",
    language: "Japonês",
    currency: "Iene",
    image: require("../../assets/japan.jpg"),
    summary: "Explore tradições, cidades e costumes japoneses.",
  },
];
export const residents = [
  {
    id: "ana",
    name: "Ana",
    countryId: "portugal",
    city: "Lisboa",
    bio: "Gosto de conversar sobre adaptação, moradia e rotina.",
  },
  {
    id: "bruno",
    name: "Bruno",
    countryId: "usa",
    city: "Boston",
    bio: "Compartilho experiências da vida cotidiana.",
  },
  {
    id: "carla",
    name: "Carla",
    countryId: "paraguay",
    city: "Assunção",
    bio: "Podemos conversar sobre cultura e adaptação.",
  },
  {
    id: "diego",
    name: "Diego",
    countryId: "uk",
    city: "Londres",
    bio: "Compartilho experiências de transporte e rotina.",
  },
  {
    id: "emi",
    name: "Emi",
    countryId: "japan",
    city: "Tóquio",
    bio: "Gosto de conversar sobre idioma e cultura.",
  },
];


const countryCodes = { usa: "US", portugal: "PT", paraguay: "PY", uk: "GB", japan: "JP" };

export const destinationOptions = countries.map(({ id, name }) => ({ code: countryCodes[id], name }));
export const countryOptions = [{ code: "BR", name: "Brasil" }, ...destinationOptions];
