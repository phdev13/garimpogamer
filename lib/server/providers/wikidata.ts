import { fetchJson } from '../http';

const ENDPOINT = 'https://query.wikidata.org/sparql';

interface SparqlResponse {
  head: { vars: string[] };
  results: {
    bindings: Array<Record<string, { type: string; value: string; 'xml:lang'?: string; datatype?: string }>>;
  };
}

function buildQueryUrl(query: string) {
  return `${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
}

function labelFromUri(uri: string) {
  return uri.split('/').pop() || uri;
}

export interface WikidataGame {
  id: string;
  title: string;
  releaseDate: string;
  description: string;
  coverUrl: string;
  genres: string[];
}

export async function searchWikidataGames(query: string, limit = 24): Promise<WikidataGame[]> {
  const sparql = `
    PREFIX wd: <http://www.wikidata.org/entity/>
    PREFIX wdt: <http://www.wikidata.org/prop/direct/>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    SELECT ?game ?gameLabel ?release ?image ?genreLabel WHERE {
      ?game wdt:P31 wd:Q7889.
      ?game rdfs:label ?gameLabel.
      FILTER(LANG(?gameLabel) = "en")
      FILTER(CONTAINS(LCASE(?gameLabel), LCASE("${query.replace(/"/g, '\\"')}")))
      OPTIONAL { ?game wdt:P577 ?release. }
      OPTIONAL { ?game wdt:P18 ?image. }
      OPTIONAL { ?game wdt:P136 ?genre. ?genre rdfs:label ?genreLabel FILTER(LANG(?genreLabel) = "en") }
    }
    LIMIT ${limit}
  `;

  const response = await fetchJson<SparqlResponse>(buildQueryUrl(sparql), {
    headers: {
      Accept: 'application/sparql-results+json',
      'User-Agent': 'GarimpoGamer/1.0',
    },
  });

  return response.results.bindings.map((row) => {
    const title = row.gameLabel?.value || labelFromUri(row.game?.value || '');
    return {
      id: row.game?.value || title,
      title,
      releaseDate: row.release?.value ? row.release.value.slice(0, 10) : '',
      description: `Título encontrado no catálogo público do Wikidata.`,
      coverUrl: row.image?.value ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(row.image.value.split('/').pop() || '')}` : '',
      genres: row.genreLabel?.value ? [row.genreLabel.value] : [],
    };
  }).filter((item) => item.title);
}
