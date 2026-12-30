# Fermat · Trois rayons

Une exploration numérique des développantes de Fermat-1 et Fermat-5 dans le carré des paramètres complexes [−5,5]².

**[Explorer l’atlas interactif](https://bertrandderoin.github.io/atlas-fermat/)**

[Disques de Fermat-1 en 1 + i](https://bertrandderoin.github.io/atlas-fermat/?m=F1&view=disk&x=1&y=1) · [Disques de Fermat-5 en 4 + 4i](https://bertrandderoin.github.io/atlas-fermat/?m=F2&view=disk&x=4&y=4) · [Frontières](https://bertrandderoin.github.io/atlas-fermat/?view=map)

[Protocole scientifique](Protocole.md) · [Méthode pour les frontières](Methode_frontieres.md) · [Données](donnees/)

## Premier essai

Ouvrir le lien dans un navigateur récent sur ordinateur. À la première utilisation de chaque modèle, le navigateur charge ses coefficients (16,9 Mo), puis calcule les images localement. Un clic sur **Copier le lien** permet de transmettre le paramètre et la vue choisis.

1. Choisir Fermat-1 avec ε = 1 + i puis Fermat-5 avec ε = 4 + 4i.
2. Cliquer sur **Présentation** pour masquer le sélecteur. Les trois disques sources de rayons 0,999, 0,9999 et 0,99999 ont le même paramètre et la même projection. Un écran large permet de les voir côte à côte.
3. Survoler les images pour lire simultanément les nombres de préimages. Double-cliquer pour zoomer autour d’un point. Déplacer une image déplace les trois. Cliquer sur le rayon d’un dessin pour l’agrandir.
4. Essayer **Superposer les contours**. Les couleurs de trait des trois rayons sont celles des titres. Les aplats donnent les multiplicités estimées. Les pixels sable appellent à la prudence.
5. Pour approfondir, choisir **Très fin** et exporter la planche avec **PNG HD**. Le calcul emploie davantage de mémoire. En cas de difficulté, fermer les onglets inutilisés et revenir au mode Précis.
6. Dans **Frontières**, activer les tangences directes. Le sélecteur au-dessous du profil donne accès aux branches suivies depuis r₁₀. Un clic sur **Dessiner ce paramètre** envoie le dernier contact retrouvé au comparateur.

## Fermat-1

![Fermat-1, paramètre 1 + i](planches/F1_1_1.png)

Autres planches · [1,2 i](planches/F1_0_1.2.png) · [1,3](planches/F1_1.3_0.png)

## Fermat-5

![Fermat-5, paramètre 4 + 4i](planches/F2_4_4.png)

Autres planches · [5](planches/F2_5_0.png) · [4,5 − 1,5 i](planches/F2_4.5_-1.5.png)

## Portée

Les disques développés représentent des images à rayon fini. Les courbes à r₁₁ et r₁₂ concernent des disques beaucoup plus grands. Les tangences suivies sur certaines directions ne déterminent pas nécessairement le premier contact. La bande de limite extrapolée conserve son sens empirique.

## Fonctionnement

GitHub Pages sert le site depuis la racine du dépôt. Les calculs ont lieu dans le navigateur. Les cartes des paramètres et les contacts sont dans `app/cartes.js`. Le calculateur `app/calcul.js` traite les quatre blocs de coefficients de chaque famille, dont le navigateur vérifie les empreintes avant assemblage. Les noms F1 et F2 désignent respectivement Fermat-1 et Fermat-5.

Pour consulter une copie locale du dépôt avec Python 3, lancer `python -m http.server 8000 --bind 127.0.0.1` à la racine et ouvrir [le site local](http://127.0.0.1:8000/).
