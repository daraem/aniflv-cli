const readline = require('node:readline');

const mainURL = "https://www3.animeflv.net"
const searchURL = "https://www3.animeflv.net/browse?q="

const maxPage = 50

function getSearchURL(name) {
	return `${searchURL}${name}`
}

async function fetchSearch(url) {
	const regex_ul = /<ul class="ListAnimes[^>]*([\s\S]*?)<\/ul>/m
	const regex_li = /<li>([\s\S]*?)<\/li>/gm
	const regex_title = /<h3 class="Title">([\s\S]*?)<\/h3>/m
	const regex_href = /<a href="([\s\S]*?)">/
	const regex_ep = /"code":"(https:\\\/\\\/mega\.nz([\s\S])*?)}/m

	const data = await fetch(url)

	if(data.status != 200) {
		console.log("No se ha podido conectar con AnimeFLV")
		return
	}

	const text = await data.text()

	const listContent = text.match(regex_ul)[0]
	const arr = [...listContent.matchAll(regex_li)]

	if(arr.length == 0) {
		console.log("No se han encontrado animes")
		return
	}

	for (const [index, anime] of arr.entries()) {
		console.log(index, anime[0].match(regex_title)[1])
	}
	
	const rl = readline.createInterface({
	  input: process.stdin,
	  output: process.stdout,
	});

	await rl.question("Selecciona: ", d => {
		rl.close()

		if(isNaN(d)) {
			console.log("No ha ingresado un número")
			return
		}
	
		if(Number(d) > arr.length) {
			console.log("Inserte un número dentro del rango")
			return
		}


		const title = (arr[d][0].match(regex_title)[1])
		const anime = (arr[d][0].match(regex_href)[1])
		fetchEpisodes(anime.split("/anime/")[1], maxPage)
	})
}


let currentPage = 0
async function fetchEpisodes(id, max, start=0) {
	const regex_title = /<h1 class="Title"[^>]*([\s\S]*?)<\/h1>/m
	const episodes = []

 	for(let i = start; i<start+max; i++) {
		const epURL = `${mainURL}/ver/${id}-${i+1}`
		const data = await fetch(epURL)
		if(data.status != 200) {
			break
		}
		
		const text = await data.text()
		const title = text.match(regex_title)[1].substring(1)
		episodes.push({'ep': i+1, 'title': title, 'url': epURL})
	}
	let next_page = await fetch(`${mainURL}/ver/${id}-${max+start+1}`)
	next_page = next_page.status == 200

	episodes.forEach(d => {
		console.log(`[${d.ep}] - ${d.title}`)
	})
	if(next_page) {
		console.log("[+] - Siguiente página")
	}

	const rl = readline.createInterface({
	  input: process.stdin,
	  output: process.stdout,
	});

	await rl.question("Selecciona: ", d => {
		rl.close()
	
		if((Number(d)) > episodes.length + (max * currentPage)) {
			console.log("Inserte un número dentro del rango")
			return
		}

		if(d=='+' && next_page) {
			currentPage += 1
			fetchEpisodes(id, max, max*currentPage)
		} else {
			loadEpisode(episodes[(Number(d)-1) % max].url, Number(d))
		}
		
	})
}


async function loadEpisode(url, ep) {
	const regex_videos = /var videos = ([\s\S]*?)}]}/

	const data = await fetch(url)
	const text = await data.text()

	const videoData = JSON.parse(text.match(regex_videos)[1] + '}]}')

	videoData.SUB.forEach(a => {
		console.log(`[${a.server}] - ${a.code}`)
	})

	const nextEp = url.substring(0, url.length - 1) + (ep + 1)
	const nextFetch = await fetch(nextEp)
	
	if(nextFetch.status == 200) {
		const rl = readline.createInterface({
		  input: process.stdin,
		  output: process.stdout,
		});

		await rl.question("Siguiente episodio [Y/n] ", d => {
			rl.close()
			if(d.toLowerCase() == 'y' || d == '') {
				loadEpisode(nextEp, ep + 1)
			}
		})
	}
}


async function main() {
	if(process.argv.length <3) {
		return
	}

	let searchParam = ''
	for(let i = 2; i<process.argv.length; i++) {
		searchParam += `${process.argv[i]} `
	}

	await fetchSearch(getSearchURL(searchParam))
}

main()
