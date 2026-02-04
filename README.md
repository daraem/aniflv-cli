# aniflv-cli

Aniflv-cli se trata de un programa similar a [ani-cli](https://github.com/pystardust/ani-cli) que hace uso de [AnimeFLV](https://www3.animeflv.net/index.php) para poder ver anime subtitulado al español desde la terminal.

## Uso

Sin [SEA](https://nodejs.org/api/single-executable-applications.html)
```
node main.js <Nombre del anime>
```

Con [SEA](https://nodejs.org/api/single-executable-applications.html)
```
./aniflv-cli <Nombre del anime>
```

## Build
El programa está pensado para ser compilado en un ejecutable usando la generación de archivos ejecutables built-in de las últimas versiones de Node (Inestable). 
```
node --build-sea sea-config.json
```
