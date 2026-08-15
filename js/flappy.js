function novoElemento(tagName, className) {
    const e = document.createElement(tagName)
    e.className = className
    return e
}


function Barreira(reversa = false) {
    this.elemento = novoElemento('div', 'barreira')

    const borda = novoElemento('div', 'borda')
    const corpo = novoElemento('div', 'corpo')
    this.elemento.appendChild(reversa ? corpo : borda)
    this.elemento.appendChild(reversa ? borda : corpo)

    this.setAltura = altura => corpo.style.height = `${altura}px`


}

// const b = new Barreira(false)
// b.setAltura(200)
// document.querySelector('[wm-flappy]').appendChild(b.elemento)


function ParDeBarreiras(altura, abertura, x) {
    this.elemento = novoElemento('div', 'par-de-barreiras')

    this.superior = new Barreira(true)
    this.inferior = new Barreira(false)

    this.elemento.appendChild(this.superior.elemento)
    this.elemento.appendChild(this.inferior.elemento)


    this.sortearAbertura = () => {
        const alturaSuperior = Math.random() * (altura - abertura)
        const alturaInferior = altura - abertura - alturaSuperior
        this.superior.setAltura(alturaSuperior)
        this.inferior.setAltura(alturaInferior)


    }

    this.getX = () => parseInt(this.elemento.style.left.split('px')[0])
    this.setX = x => this.elemento.style.left = `${x}px`
    this.getLargura = () => this.elemento.clientWidth

    this.sortearAbertura()
    this.setX(x)
}
const DESLOCAMENTO_INICIAL = 5
const DESLOCAMENTO_MAXIMO = 13
const PONTOS_POR_ACELERACAO = 10

function deslocamentoPorPontos(pontos) {
    const nivel = Math.floor(pontos / PONTOS_POR_ACELERACAO)
    return Math.min(DESLOCAMENTO_INICIAL + nivel * 2, DESLOCAMENTO_MAXIMO)
}

function Barreiras(altura, largura, abertura, espaco, notificarPonto) {
    this.pares = [
        new ParDeBarreiras(altura, abertura, largura),
        new ParDeBarreiras(altura, abertura, largura + espaco),
        new ParDeBarreiras(altura, abertura, largura + espaco * 2),
        new ParDeBarreiras(altura, abertura, largura + espaco * 3)
    ]

    let deslocamento = DESLOCAMENTO_INICIAL

    this.setDeslocamento = num => deslocamento = num

    this.animar = () => {
        this.pares.forEach(par => {
            par.setX(par.getX() - deslocamento)

            //quando o elemento sair da área do jogo

            if (par.getX() < -par.getLargura()) {
                par.setX(par.getX() + espaco * this.pares.length)
                par.sortearAbertura()
            }

            const meio = largura / 2
            const cruzouOMeio = par.getX() + deslocamento >= meio
                && par.getX() < meio
            if (cruzouOMeio) notificarPonto()

        })
    }
}


const TECLAS_DE_VOO = ['Space', 'ArrowUp', 'KeyW']

function Passaro(alturaJogo) {
    let voando = false

    this.elemento = novoElemento('img', 'passaro')
    this.elemento.src = 'imgs/passaro.png'
    this.elemento.alt = 'Pássaro'

    this.getY = () => parseInt(this.elemento.style.bottom.split('px')[0])

    this.setY = y => this.elemento.style.bottom = `${y}px`

    this.tocouOChao = false

    const iniciarVoo = () => voando = true
    const pararVoo = () => voando = false

    window.addEventListener('keydown', e => {
        if (!TECLAS_DE_VOO.includes(e.code)) return
        e.preventDefault()
        iniciarVoo()
    })
    window.addEventListener('keyup', e => {
        if (!TECLAS_DE_VOO.includes(e.code)) return
        e.preventDefault()
        pararVoo()
    })
    window.addEventListener('mousedown', iniciarVoo)
    window.addEventListener('mouseup', pararVoo)
    window.addEventListener('touchstart', e => {
        e.preventDefault()
        iniciarVoo()
    }, { passive: false })
    window.addEventListener('touchend', pararVoo)

    window.ontouchstart = e => {
        e.preventDefault()
        voando = true
    }
    window.ontouchend = e => {
        e.preventDefault()
        voando = false
    }
    window.ontouchcancel = e => {
        e.preventDefault()
        voando = false
    }

    window.onmousedown = e => voando = true
    window.onmouseup = e => voando = false

    this.animar = () => {
        const novoY = this.getY() + (voando ? 8 : -5)
        const alturaMaxima = alturaJogo - this.elemento.clientHeight
        
        if(voando) this.elemento.className = "passaro-voando"
        else{
            this.elemento.className = "passaro"
        }


        if (novoY <= 0) {
            this.setY(0)
            this.tocouOChao = true
        } else if (novoY >= alturaMaxima) {
            this.setY(alturaMaxima)
        } else {
            this.setY(novoY)
        }



    }

    this.setY(alturaJogo / 2)
    

}



function Progresso() {
    this.elemento = novoElemento('span', 'progresso')

    this.atualizarPonto = pontos => this.elemento.innerHTML = pontos

    this.atualizarPonto(0)

}


// const barreiras = new Barreiras(700, 1200, 300, 500)
// const passaro = new Passaro(700)
// const areaDoJogo = document.querySelector('[wm-flappy]')

// areaDoJogo.appendChild(passaro.elemento)
// areaDoJogo.appendChild(new Progresso().elemento)

// barreiras.pares.forEach(par => areaDoJogo.appendChild(par.elemento))

// setInterval(() => {
//     barreiras.animar()
//     passaro.animar()
// }, 20)



//o png do pássaro tem áreas transparentes, então a hitbox é menor que a imagem
const MARGEM_DA_HITBOX = 0.15

function hitboxDoPassaro(elemento) {
    const r = elemento.getBoundingClientRect()
    const margemX = r.width * MARGEM_DA_HITBOX
    const margemY = r.height * MARGEM_DA_HITBOX

    return {
        left: r.left + margemX,
        top: r.top + margemY,
        width: r.width - margemX * 2,
        height: r.height - margemY * 2
    }
}

function estaoSobrepostos(a, b) {
    const horizon = a.left + a.width >= b.left && b.left + b.width >= a.left
    const vertical = a.top + a.height >= b.top && b.top + b.height >= a.top

    return horizon && vertical



}

function colidiu(passaro, barreiras){
    if(passaro.tocouOChao) return true

    let colidiu = false
    const areaDoPassaro = hitboxDoPassaro(passaro.elemento)

    barreiras.pares.forEach(parDeBarreiras => {
        if(!colidiu){
            const superior = parDeBarreiras.superior.elemento
            const inferior = parDeBarreiras.inferior.elemento

            colidiu = estaoSobrepostos(areaDoPassaro, superior.getBoundingClientRect()) || 
                      estaoSobrepostos(areaDoPassaro, inferior.getBoundingClientRect())


        }
    })

    return colidiu

}








function ajustarEscala(areaDoJogo, largura, altura) {
    const container = areaDoJogo.parentElement
    const titulo = document.querySelector('h1')
    const rodape = document.querySelector('footer')

    // padding do body (15+15) + margin-bottom do h1 (15) + margin-top do footer (15)
    const folgaVertical = 60
    const folgaHorizontal = 30

    const alturaRodape = rodape ? rodape.getBoundingClientRect().height : 0
    const larguraDisponivel = window.innerWidth - folgaHorizontal
    const alturaDisponivel = window.innerHeight - titulo.getBoundingClientRect().height - alturaRodape - folgaVertical

    const escala = Math.min(1, larguraDisponivel / largura, alturaDisponivel / altura)

    areaDoJogo.style.transform = `scale(${escala})`
    container.style.width = `${areaDoJogo.offsetWidth * escala}px`
    container.style.height = `${areaDoJogo.offsetHeight * escala}px`
}

function FlappyBird() {
    let pontos = 0

    const areaDoJogo = document.querySelector('[wm-flappy]')
    const altura = areaDoJogo.clientHeight
    const largura = areaDoJogo.clientWidth

    ajustarEscala(areaDoJogo, largura, altura)
    window.onresize = () => ajustarEscala(areaDoJogo, largura, altura)
    if (document.fonts) {
        document.fonts.ready.then(() => ajustarEscala(areaDoJogo, largura, altura))
    }

    const progresso = new Progresso()
    const barreiras = new Barreiras(altura, largura, 300, 400, () => {
        progresso.atualizarPonto(++pontos)
        barreiras.setDeslocamento(deslocamentoPorPontos(pontos))
    })
    const passaro = new Passaro(altura)
    
   
    


    areaDoJogo.appendChild(progresso.elemento)
    areaDoJogo.appendChild(passaro.elemento)
    barreiras.pares.forEach(par => areaDoJogo.appendChild(par.elemento))

    this.start = () => {
        //loop do jogo
        const temporizador = setInterval(() => {
            barreiras.animar()
            passaro.animar()

            if(colidiu(passaro, barreiras)){
                clearInterval(temporizador)
                const msg = novoElemento('div','msg')
                const cont = novoElemento('h1','')
                msg.appendChild(cont)
                
                cont.innerHTML = "Você Perdeu!"    
                
                areaDoJogo.appendChild(msg)
            }

        }, 20);
    }
}

new FlappyBird().start()