package main

// Lo común de la ventana propia: el puente con la página, el seguro y la prueba automática.
// La página solo puede pedir cinco cosas: abrir una dirección https, abrir el modo barra, moverlo, cerrarlo y la pantalla completa.
// El seguro: la primera vez se anota que la ventana va a abrir. Si el sistema la tumba antes de cargar, la vez siguiente se usa el navegador.

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

const titulo = "Polarización"

var moverVentana func() // solo donde la tira no tiene marco: se arrastra desde el juego

var marca string // archivo del seguro: «0» intentó y no cargó, «1» ya funciona

func segura(casa string) bool {
	marca = filepath.Join(casa, "ventana.estado")
	b, err := os.ReadFile(marca)
	if err != nil {
		os.WriteFile(marca, []byte("0"), 0o600)
	}
	return err != nil || string(b) == "1"
}

// Se pone antes de que cargue la página; ENVIAR es la forma de hablar de cada sistema
const puenteJS = `(function(){var p=function(m){try{ENVIAR}catch(e){}};
window.polBarra=function(){p('b')};window.polCierra=function(){p('c')};MUEVE
window.open=function(u){p('a'+u);return null};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[target=_blank]');if(a){e.preventDefault();p('a'+a.href)}},true);
document.addEventListener('keydown',function(e){if(e.key==='F11'){e.preventDefault();p('f')}},true);
window.addEventListener('load',function(){p('l')});
PRUEBA})()`

const pruebaJS = `window.addEventListener('load',function(){setTimeout(function(){var n=+(localStorage.getItem('pol.prueba')||0)+1;localStorage.setItem('pol.prueba',n);p('t'+(document.querySelector('.menu,.enbarra canvas')?'BIEN':'MAL')+' vez='+n+' letra='+document.fonts.check('20px Titulo')+' ventana='+innerWidth+'x'+innerHeight)},2500)});`

func puente(enviar string) string {
	pr := ""
	if os.Getenv("POL_PRUEBA") != "" {
		pr = pruebaJS
	}
	mu := ""
	if moverVentana != nil {
		mu = "window.polMueve=function(){p('m')};"
	}
	puenteJS := strings.Replace(puenteJS, "MUEVE", mu, 1)
	return strings.Replace(strings.Replace(puenteJS, "ENVIAR", enviar, 1), "PRUEBA", pr, 1)
}

// Atiende lo que pide la página. completa cambia la pantalla completa; cerrar termina el programa (solo en la prueba).
func atender(m string, completa, cerrar func()) {
	if m == "" {
		return
	}
	switch m[0] {
	case 'a':
		if strings.HasPrefix(m, "ahttps://") && !strings.ContainsAny(m, " \"'\n\r\\") {
			abrirFuera(m[1:])
		}
	case 'b': // abre la tira de La Capital en otra ventana del mismo programa
		if yo, err := os.Executable(); err == nil && !enBarra {
			exec.Command(yo, "--barra").Start()
		}
	case 'c':
		if enBarra {
			cerrar()
		}
	case 'm':
		if moverVentana != nil {
			moverVentana()
		}
	case 'l':
		os.WriteFile(marca, []byte("1"), 0o600)
	case 'f':
		completa()
	case 't':
		if f := os.Getenv("POL_PRUEBA"); f != "" {
			os.WriteFile(f, []byte(m[1:]+"\n"), 0o600)
			go func() { time.Sleep(3 * time.Second); cerrar() }()
		}
	}
}
