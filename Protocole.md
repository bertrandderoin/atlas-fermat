# Développantes de Fermat et premiers contacts

Édition Trois rayons · 30 décembre 2026

## 1. Deux problèmes d’injectivité

Le potentiel holomorphe φ provient du modèle DM555 de la famille choisie. F1 désigne Fermat-1, F2 désigne Fermat-5. Les solutions de

$$
y'' + \frac{\varepsilon}{2}\varphi y = 0,\qquad
(u(0),u'(0))=(1,0),\quad (v(0),v'(0))=(0,1)
$$

définissent la développante $f_\varepsilon=v/u$ dans la sphère de Riemann. Le Wronskien $uv'-u'v$ est constant et vaut 1. Ainsi $f'_\varepsilon=1/u^2$ là où u est non nulle. Aux pôles, la carte réciproque donne le même constat d’injectivité locale.

Pour un paramètre fixé, on représente les images de trois disques concentriques $D_r$. En gardant la projection fixe, on peut comparer les multiplicités des préimages en chaque valeur régulière a. Quand r augmente, ces multiplicités ne peuvent que croître au sens large. Un changement de couleur quantifie un recouvrement supplémentaire.

La carte des paramètres décrit une autre expérience. On cherche la première perte d’injectivité le long de $\varepsilon=s\exp(i\alpha)$ à partir du centre. Le seuil polygonal et la bande d’extrapolation reprennent les données de l’édition Horizons. Les [définitions des seuils et de la bande](Methode_frontieres.md) restent applicables. Les contacts ajoutés sont ponctuels et distincts de cette enveloppe.

## 2. Séries pour le comparateur

On prend R = 0,99999 et on note $a_n$ les coefficients de $y(Rz)$, $b_k$ ceux de $-R^2z^2\varphi(Rz)/2$. L’identification des puissances donne, pour $n\geq2$,

$$
a_n=\frac{\varepsilon}{n(n-1)}\sum_{k=2}^n b_k a_{n-k}.
$$

Les deux solutions partent respectivement de (1,0) et (0,R). L’algorithme résout récursivement la première moitié de chaque bloc de coefficients, accumule sa contribution à la seconde moitié par convolution rapide puis résout la seconde moitié. Les blocs de longueur au plus 32 utilisent une sommation directe. Pour les deux plus petits rayons, les coefficients portent le facteur $(r/R)^n$ avant transformation inverse.

Le potentiel est calculé par transport du système de Gauss–Manin du laboratoire, sans nouvelle évaluation de fonctions thêta. Les échantillonnages aux rayons 0,9, 0,99, 0,999, 0,9999 et 0,99999 comportent respectivement 1 024, 8 192, 65 536, 524 288 et 4 194 304 directions. Des arcs courts partent de germes transportés radialement. Les raccords les plus sensibles sont repris avec transport dans les deux sens et contrôle par médiane des composantes. La transformée de Fourier de chaque cercle alimente une plage de fréquences. Une transition progressive dans les plages communes limite les effets du changement de grille.

Le fichier contient 2 097 152 termes complexes par modèle, dont 16 384 stockés sur 64 bits par composante et les suivants sur 32 bits. Le calcul du navigateur se fait en double précision. Le stockage du potentiel permet de choisir tout paramètre du carré sans télécharger un fichier par image.

| Rayon | Sommets initiaux en mode Précis | Sommets initiaux en mode Très fin |
| --- | ---: | ---: |
| 0,999 | 65 536 | 131 072 |
| 0,9999 | 524 288 | 1 048 576 |
| 0,99999 | 4 194 304 | 4 194 304 |

La série est évaluée sur ces grilles. Le nombre de sommets peut excéder le nombre de coefficients. Les arcs sont ensuite subdivisés localement par interpolation sur 20 nœuds. Les tests portent sur la distance cordale des extrémités et la variation relative du dénominateur de projection. Le mode Très fin resserre ces tests sur les trois cercles. La couche colorée est suspendue si une limite de profondeur ou de travail empêche la résolution.

## 3. Multiplicités et incertitudes de couleur

La carte commune est au choix $w$, $1/w$ ou $(w+1)/(1-w)$. En mode automatique on maximise la plus petite distance cordale échantillonnée au pôle de projection sur les trois contours. Pour un point fini a hors du contour projeté, le principe de l’argument appliqué à la différence de la développante projetée et de a donne

$$
N_r(a)=P_r+\operatorname{Ind}(f_\varepsilon(\partial D_r),a)
$$

où f est lu dans cette carte et $P_r$ est le nombre de pôles de la carte dans le disque. La région extérieure peut donc être colorée. Au voisinage d’un pôle, une faible erreur sphérique peut produire une grande variation dans le plan.

Le programme vérifie la variation d’argument du dénominateur sur le contour entier et sur les deux décimations par parité. Il demande trois indices de pôles concordants, non négatifs, avec pas de phase inférieur à 0,78π et dénominateur suffisamment éloigné de zéro. Un balayage des segments orientés donne ensuite la multiplicité estimée au centre de chaque pixel. Chaque désaccord entre les trois comptages, toute valeur négative ou toute diminution sur trois valeurs comparables fait l’objet d’un signalement sable. En mode strict, un signalement suspend le remplissage du panneau concerné. Le tracé visible peut être allégé à l’échelle de l’écran après le comptage.

Sur 32 paramètres par famille en mode Précis avec des grilles communes de 400 × 400 pixels, 4 699 positions ont été écartées dans Fermat-1 et 566 dans Fermat-5 pour désaccord sur au moins un rayon. Parmi les 10 234 735 positions restantes, aucune diminution n’a été observée. Ces comparaisons sont fortement corrélées. Ce contrôle ne prouve pas l’exactitude des couleurs.

Pour Fermat-1 en $4-i$ dans la carte w, une première expérience à 2 097 152 sommets initiaux donnait 4 234 pôles au rayon 0,99999, y compris après décimation. Les essais à 4 194 304 et 8 388 608 en donnent tous deux 4 233. Les deux modes conservent donc la première de ces deux grilles plus denses. Sur 12 paramètres par famille les nombres de pôles des deux modes retenus concordent aux trois rayons.

## 4. Contrôle du contour

Pour les paires homogènes (u,v) et (U,V), la distance cordale employée est

$$
\chi = \frac{|uV-vU|}{\sqrt{(|u|^2+|v|^2)(|U|^2+|V|^2)}}.
$$

On a comparé la reconstruction à des intégrations radiales distinctes sur une grille de 49 paramètres du carré et 512 angles intercalaires. Les calculs de contrôle utilisent le même potentiel et un autre chemin de calcul. Deux des 512 arguments ont nécessité une reprise du transport en précision étendue dans chaque famille. Les maxima suivants concernent le mode Très fin, sur 25 088 comparaisons par famille et par rayon.

| Famille | 0,999 | 0,9999 | 0,99999 |
| --- | ---: | ---: | ---: |
| Fermat-1 | 1,53 × 10⁻¹⁰ | 5,81 × 10⁻⁹ | 4,76 × 10⁻⁸ |
| Fermat-5 | 3,93 × 10⁻¹² | 5,76 × 10⁻¹⁰ | 1,36 × 10⁻⁹ |

Il s’agit de maxima observés, sans garantie uniforme entre points ou sur le carré. En particulier les courbes polygonales à r₁₁ et r₁₂ utilisent des calculs différents.

## 5. Contacts directs au-delà de r₁₀

Pour $r_j=1-10^{-j}$ on part des tangences du tour direct à r₁₀. À α fixé, on fait varier le module s de ε et les arguments sources θ₁ et θ₂. Avec $z_k=r\exp(i\theta_k)$ on impose

$$
f_\varepsilon(z_1)=f_\varepsilon(z_2),\qquad
\arg\left(-\frac{z_1 f'_\varepsilon(z_1)}{z_2 f'_\varepsilon(z_2)}\right)=0 .
$$

Le prédicteur utilise les dérivées des solutions par rapport au paramètre et au rayon. Le correcteur de Newton travaille sur les trois équations réelles, avec contrôle d’orientation et réduction de pas. Les arrivées validées sont recalculées sur un second chemin. Sont exigés notamment un défaut cordal inférieur à 10⁻¹⁴, un résidu de phase inférieur à 10⁻⁸ et un défaut du Wronskien inférieur à 10⁻¹⁵.

| Famille | Directions tentées | Arrivées à r₁₁ | Arrivées à r₁₂ |
| --- | ---: | ---: | ---: |
| Fermat-1 | 98 | 54 | 51 |
| Fermat-5 | 79 | 66 | 57 |

Les directions privilégient les anomalies, les reculs importants et les fenêtres voisines. Elles ne constituent pas une grille uniforme. À 7,625° sur Fermat-1, le suivi donne s₁₁ ≈ 0,86776780 et s₁₂ ≈ 0,86774886. La forte inversion du seuil polygonal ne se retrouve pas sur cette branche. À 325° sur Fermat-5, s₁₂ ≈ 2,68268613 sur la branche suivie contre environ 2,68025485 pour le seuil polygonal. Cette différence peut impliquer un changement de branche ou une erreur du contour discret. Aucune des deux explications n’est imposée par ces seuls tests.

Dans les CSV triptyque_contacts, les positions sources sont en radians et les angles α en degrés. Additionner les colonnes d’ajout à la composante principale en précision étendue pour les arguments et le module. Une ligne en échec ne contient pas de seuil de remplacement. Les fichiers continuations conservent les subdivisions de pas et les arrêts. Le champ points de controles_triptyque donne pour chaque paramètre, par rayon, la médiane, le 99ᵉ centile et le maximum des écarts. Les champs ms et total sont des durées observées sur le poste de calcul.

