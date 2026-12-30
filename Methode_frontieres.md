# Horizons de Fermat

Laboratoire Doppelganger · 30 décembre 2026

## Deux objets à distinguer

Le paramètre complexe ε varie dans un plan. Les familles F1 et F2 désignent respectivement Fermat-1 et Fermat-5. Le potentiel φ est celui du modèle DM555 correspondant. Les solutions de y″ + εφy/2 = 0 vérifient u(0) = v′(0) = 1 et u′(0) = v(0) = 0. La développante fε = v/u prend ses valeurs dans la sphère de Riemann. Son Wronskien vaut 1 avec la convention u v′ − u′ v.

Dans « Frontières », on cherche où fε commence à perdre l’injectivité sur un disque source de rayon rⱼ = 1 − 10⁻ʲ. Dans « Dessins », on fixe ε et on représente fε(Dᵣ) avec ses multiplicités, à r = 0,9, 0,99 ou 0,999. Le bouton reliant ces vues reprend le paramètre s₁₂ exp(iα) et ouvre le disque de rayon 0,999. Il est donc normal qu’un recouvrement très proche du cercle unité n’y soit pas encore visible.

## I. Premières transitions

À direction α fixée, on suit ε = s exp(iα) depuis 0. Le premier seuil idéal serait l’extrémité de l’intervalle d’injectivité issu de 0 le long de ce rayon. Il décroît au sens large lorsque le disque source grandit. Cette description ne suppose pas que l’ensemble entier soit étoilé et ne recherche pas d’éventuelles réentrées. L’injectivité sur le disque ouvert équivaut à l’injectivité sur chacun des disques d’une exhaustion, car deux points distincts appartiennent ensemble à l’un de ces disques. Cette observation ne contrôle ni la vitesse de convergence des seuils ni les erreurs de discrétisation.

L’observable numérique est la première transition détectée par croisement strict d’arêtes non voisines du contour polygonal. À r₉, r₁₀, r₁₁ et r₁₂, chaque famille a 2 880 directions espacées de 0,125° et 360 milieux supplémentaires choisis d’après les variations du tour précédent et un pilote. Les segments affichés entre ces directions sont interpolés. Le maillage adaptatif du cercle source est distinct de la grille des paramètres.

| Famille | Témoin initial | Maillage de référence | Témoin fin | Largeur radiale finale |
| --- | ---: | ---: | ---: | ---: |
| Fermat-1 | 17 904 | 19 952 | 22 000 | 7,749 × 10⁻⁷ |
| Fermat-5 | 27 072 | 29 120 | 31 168 | 2,325 × 10⁻⁶ |

Le calcul utilise les potentiels et les coefficients historiques complétés aux nouveaux arguments sources. Les mailles proches des contacts récurrents et les grandes arêtes sont subdivisées en priorité. Chaque passe ajoute 2 048 arguments. Le dernier témoin de Fermat-1 fait apparaître des arêtes extrêmement proches dont le croisement est instable. Pour conserver un protocole commun, on utilise la passe intermédiaire sur les deux familles et on inclut le dernier témoin dans les diagnostics. Les alertes du témoin fin aux deux derniers rayons concernent 328 et 1 directions respectivement.

Sur [0,E], avec E = 1,625 ou 4,875, on teste 32 intervalles, huit subdivisions du premier intervalle détecté puis treize dichotomies. sⱼ est le milieu du dernier encadrement de largeur δ = E/2²¹. Cette largeur concerne la recherche radiale du changement de réponse du polygone. L’angle, le choix des branches et le passage au contour continu peuvent dominer ce nombre. Le tour des tangences directes à r₁₀ et les anciennes loupes à r₁₂ sont conservés comme comparaisons séparées.

## II. Extrapolation et bande empirique

Écrire dⱼ = sⱼ₋₁ − sⱼ. Si sⱼ = s∞ + C 10^(−jβ) avec C > 0 et β > 0 à ces échelles, alors q = d₁₂/d₁₁ = 10^(−β) et s∞ = s₁₂ − d₁₂ q/(1 − q). L’atlas teste ce modèle local. Il retient le quotient uniquement si d₁₁ et d₁₂ dépassent 8δ, 0 < q < 0,8 et que les deux dernières transitions de référence passent les tests du croisement. Sinon le pointillé donne le scénario β = 3/4 avec d₁₂ remplacé par max(d₁₂,0). Tous les reculs mesurés sont conservés, y compris les valeurs négatives. La formule à exposant fixé n’est pas un théorème sur ces familles.

Le CSV donne un code par direction. Le code 0 désigne un scénario de substitution, le code 1 un ajustement fragile, le code 2 un ajustement concordant. Ce dernier demande en plus un quotient précédent admissible d₁₁/d₁₀ avec une variation d’exposant au plus égale à 0,25. Au milieu de s₁₁ et s₁₂, le polygone complet, ses deux décimations par parité et l’autre projection doivent conclure à l’absence de croisement à r₁₁ et à un croisement à r₁₂. S’ajoutent les contrôles des transitions et des paires, dont une séparation source d’au moins 3 × 10⁻¹⁰ radian, et les écarts de maille à r₁₂ et de méthode à r₁₀ inférieurs au dernier recul. Le classement reste celui des trois maillages.

On prend l’intervalle entre le scénario affiché et s₁₂, puis on l’élargit de chaque côté du maximum des indicateurs ci-dessous, avec un plancher de 2δ et une borne basse ramenée à zéro au besoin.

- Écarts entre les maillages témoins et la référence à r₁₂, et entre leurs prédictions brutes.
- Écart entre polygone de référence et seuil de tangence directe à r₁₀ pour le même angle.
- Variation de la prédiction brute en utilisant β = 3/4 ou le quotient précédent admissible. En l’absence de quotient admissible, le scénario fixé le remplace.
- Erreur de la prédiction de s₁₂ fondée sur s₉, s₁₀, s₁₁.

La bande « deux derniers maillages » omet les comparaisons avec le témoin initial. La bande à trois maillages garde notamment les forts écarts du premier témoin de Fermat-5. Ces enveloppes de sensibilité ne sont ni des intervalles de confiance ni des bornes d’erreur. Une source d’erreur commune aux maillages peut leur échapper.

| Sur 3 240 directions par famille | Fermat-1 | Fermat-5 |
| --- | ---: | ---: |
| Médiane de la valeur absolue de d₁₂ | 9,30 × 10⁻⁶ | 6,97 × 10⁻⁶ |
| 95ᵉ centile de la valeur absolue de d₁₂ | 9,07 × 10⁻⁵ | 1,46 × 10⁻³ |
| Plus grand recul positif | 0,001074 à 45,1875° | 0,003303 à 325° |
| Reculs nuls / négatifs | 18 / 17 | 721 / 7 |
| Écart au témoin fin supérieur à la valeur absolue de d₁₂ | 1 761 | 1 058 |
| Ajustements locaux, codes 1 et 2 | 2 016 | 1 462 |
| β médian sur ces seuls ajustements | 0,973 | 0,971 |
| Ajustements concordants, code 2 | 10 | 159 |

Les directions sont choisies en partie de façon adaptative. Ces comptes ne représentent pas des proportions de longueur d’arc. À 7,625° sur Fermat-1, d₁₂ ≈ −0,010475 est une anomalie numérique. Le gel de certains seuils et la variabilité des rapports excluent une conclusion de convergence uniforme fondée sur l’affichage. La similitude visuelle est utile à l’échelle de la carte. La priorité scientifique est de prolonger les branches concurrentes et de recalculer les contacts les plus sensibles indépendamment de la polygonalisation.

## Fichiers

Les tableaux horizon_F1.csv et horizon_F2.csv sont en UTF-8 avec virgule de séparation et point décimal. Les angles alpha_deg sont en degrés, les seuils en unités de |ε|. Les colonnes bas et haut utilisent trois maillages, bas_recent et haut_recent les deux derniers. ecart_fin compare les deux derniers seuils à r₁₂. Les cellules vides marquent les exposants non estimés. Les champs alerte et alerte_fin signalent respectivement un contrôle défavorable sur la référence à l’un des quatre rayons ou sur le dernier témoin à r₁₁ ou r₁₂. Le CSV exportable depuis le navigateur contient les colonnes principales. Les tableaux joints incluent aussi les seuils témoins et les reculs.
