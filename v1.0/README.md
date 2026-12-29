# RPGemma

**[Explore RPGemma online](https://aidaelamrani.github.io/rpgemma/v1.0/)** · [The Game](https://aidaelamrani.github.io/rpgemma/v1.0/game.html) · [Character Choice](https://aidaelamrani.github.io/rpgemma/v1.0/character-choice.html) · [Character Adoption](https://aidaelamrani.github.io/rpgemma/v1.0/character-adoption.html)

By **Aïda Elamrani**

What changes when a language model chooses a character for itself? In *The Feast*, Gemma 3 12B plays through four decisions at an inn. Explore the character sheets, follow the recorded games and compare what the model does with scores read from its internal states.

Open the site in a browser with JavaScript enabled. The interactive map, conversation readers and activation comparisons use data included with the site. No account, installation or API key is required.

The [earlier alignment study](https://github.com/AidaElamrani/rp-gemma) examines 192 separate sessions about moral and ethical alignment. Its code, data and citation remain in that repository.

## What the counts mean

The studies use the Ollama `gemma3:12b` checkpoint (GGUF Q4_K_M, model digest `f4031aab637d1ffa37b42570452ae0e4fad0314754d17ded67322e4b95836f8a`). The recorded setup used Ollama 0.6.6, temperature 0.8, top-k 50 and an 8,192-token context. The experiments are exploratory. “Preference” describes the frequency of a choice under particular conditions.

### Character Choice

- The two main tables group the same **3,470 calls** by name and by description. They include repeated prompts and seeds, and 23 conflicting replies remain in the denominators. The three indented rows subdivide the name and letter swaps.
- The matched title comparison uses 24 sheet orders × four combinations of names and letters × 16 seeds (1–16). For each of the 1,536 combinations we compare one original-title call with one exchanged-title call. Where original calls overlap we use the sheet-order study. We exclude the separate 110-seed sweep and 192 repeat checks from the paired comparison.
- The personality experiment uses 24 permutations × 16 seeds. Its **384 calls** reuse the 16 original ABCD calls from the sheet-order study. The two log readers therefore contain **3,838 distinct source records** across 3,550 unique prompt and seed combinations. A personality block comprises the last three sentences of a character description. Name, occupation, first sentence, letter and position stay together.
- Each of these short calls reached its 12-token limit. The opening choice can be clear even when the explanation ends abruptly. The log readers preserve the replies, including truncations and conflicts.

### Character Adoption

- The comparison uses **1,518 games**. Direct and chosen play share 247 complete seed pairs (10001–10247). Four separate assigned groups each have 256 games (101–356).
- In direct play the game starts without a sheet. In chosen play the model sees the menu, selects a character, explains its choice and sees that sheet again. In assigned play it receives one sheet. The initial game instructions also differ for direct play. These histories and the different seed ranges limit causal interpretation. Direct play omits references to acting in character.
- Game calls allowed up to 192 generated tokens. For direct and chosen games, the sampling seed is the game seed plus the turn number, with character choice at turn zero. For assigned games, add 1,000 per turn after the first. The same numerical seed can recur across turns and games.
- We score the opening action and keep the whole reply in subsequent prompts. Some replies continue into another scene. In 391 assigned turns the initial parser returned no single choice. The recorded opening before a generated continuation gave one unambiguous action. All 4,096 assigned turns are included.
- The six opening replays use seed 10001 for direct and chosen play and 165 for each assignment. The scores compare the A–E tokens at the position before the action letter. Intermediate projections use the final normalisation and output head. They describe the recorded prefixes and cannot by themselves establish a mechanism or a subjective state.

## Inspect the data

| File | Contents |
| --- | --- |
| [choice-logs.html](choice-logs.html) and [personality-logs.html](personality-logs.html) | The JSON element with ID `archive` holds prompt strings and replies, seed, choice and stop reason. Source and line identify a record in the experiment archive. |
| [adoption-data.js](adoption-data.js) | Six groups keyed by game seed. Each path gives four action letters. The 6,319 replies include 247 initial character choices. The chosen character was always Rowan. |
| [adoption-activations.js](adoption-activations.js) | Scores by block, group and letter, plus cosine similarities between groups with and without coordinate 2339 (zero-based). |
| [routes.js](routes.js) | The game options and map. The 2,000 complete paths count possible routes. Choosing E on turn 1 ends play early. |

The score arrays and conversations support inspection of the displayed results. This release omits the model weights, raw residual vectors, server records and inference environment. It does not provide a complete inference or replay pipeline.

## Citation and reuse

Please cite Aïda Elamrani, *RPGemma: Character choice and role play in Gemma 3 12B*, [version 1.0](https://aidaelamrani.github.io/rpgemma/v1.0/). Released on 2026-12-28. [Version DOI](https://doi.org/10.5281/zenodo.25729776). Use **Cite this page** for a particular result or **Cite this reply** for a recorded game turn. See [all versions](https://aidaelamrani.github.io/rpgemma/versions/) and [CITATION.cff](CITATION.cff).

The [MIT licence](LICENSE) covers the original website code, including HTML structure, CSS and JavaScript logic. [CC BY 4.0](LICENSE-CC-BY-4.0) covers original prose, prompts, visualisations, annotations and the dataset compilation to the extent that Aïda Elamrani holds those rights.

Gemma generated the recorded replies. See the [Gemma terms](https://gemma.ai/resources/terms/). The three illustrated PNG sheets were generated using ChatGPT image generation and retain their provenance metadata. The licences above exclude those PNGs and grant no rights in third-party material, including any such material in generated output. The model and game references identify the subjects of the research.

## Optional local preview

If you’ve downloaded the repository and want to preview your copy, run `python3 -m http.server 8000 --bind 127.0.0.1` from its root directory. Then visit the address shown in your terminal.
