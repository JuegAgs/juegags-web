$(document).ready(function () {

    const supabaseUrl =
    'https://jodnxiieuhtonqarphmp.supabase.co/';

    const supabaseKey =
    'sb_publishable_yM3wjR1uL0cVVXkvqieBdw_DiP9buj4';

    const supabaseClient =
    window.supabase.createClient(
        supabaseUrl,
        supabaseKey
    );

    // 1. Navegación interactiva entre Pestañas
    $('.nav-link').click(function () {
        var target = $(this).data('target');

        $('.nav-link').removeClass('active'); $(this).addClass('active');

        $('.section-panel').removeClass('active'); $('#' + target).addClass('active');
    });

    // 2. Motor de Búsqueda para la Ludoteca
    $('#searchGame').on('keyup', function () {
    const value = $(this).val().toLowerCase();
    $('#ludotecaContainer .game-card').each(function () {
        const textoCompleto =
            $(this).text().toLowerCase();
        $(this).toggle(
            textoCompleto.includes(value)
         );
        });
    });

    // 3. Acordeón para la sección Q/A
    $('.qa-question').click(function () {
        $(this).next('.qa-answer').slideToggle(300);
    });

    // 4. Verificador dinámico de cumpleaños desde "cumpleanos.json"
    const bannerCumple = $('.birthday-ticker');

    if (bannerCumple.length) {
        // Obtener la fecha actual del dispositivo en formato MM-DD (Ej. "10-15")
        const hoy = new Date();
        const mes = String(hoy.getMonth() + 1).padStart(2, '0');
        const dia = String(hoy.getDate()).padStart(2, '0');
        const fechaActual = `${mes}-${dia}`;

        // Leer el archivo JSON externo
        $.getJSON('./data/cumpleanos.json')
        .done(function (cumpleanosComunidad) {
            if (cumpleanosComunidad[fechaActual]) {
                const festejados = new Intl.ListFormat('es-MX', {
                    style: 'long',
                    type: 'conjunction'
                }).format(
                    cumpleanosComunidad[fechaActual]
                );
                bannerCumple.html(
                    `🎉 ¡Muchas felicidades a ${festejados} de la comunidad por su cumpleaños! 🎂`
                );
                bannerCumple.show();

            } else {
                bannerCumple.html(
                    `🎂 Hoy no tenemos cumpleañeros en la comunidad, ¡pero ven a pasar un gran rato! 🎲`
                );
            }

        })
        .fail(function () {

            console.error(
                'No se pudo cargar el archivo de cumpleaños.'
            );

        });
    }

    // Cargar ludoteca desde games.json

    $.getJSON('./data/games.json')
    .done(function(juegos){

        const container = $('#ludotecaContainer');

        $('#gamesCount').text(
            `🎲 ${juegos.length} juegos registrados`
        );

        juegos.forEach(function(juego){

            container.append(`

            <div class="game-card">

                <img
                    src="${juego.imagen || './assets/images/no-image.jpg'}"
                    alt="${juego.nombre}"
                    class="game-image">

                <strong>${juego.nombre}</strong>

                <div class="game-meta">
                    👥 Jugadores: ${juego.jugadores}
                </div>

                <div class="game-meta">
                    ⏱️ Duración: ${juego.duracion}
                </div>

                <div class="game-meta">
                    📅 Año: ${juego.anio}
                </div>

                <div class="game-meta">
                    👤 Propietarios:
                    ${juego.duenos.join(', ')}
                </div>

            </div>

        `);

        });

    })
    .fail(function(){

        console.error(
            'No se pudo cargar games.json'
        );

    });
/*  //RESPALDO EVENTOS JSON
    // Cargar eventos desde eventos.json

    $.getJSON('./data/eventos.json')

        .done(function (eventos) {

            console.log("EVENTOS CARGADOS");
            console.log(eventos);

            const containerEventos =
                $('#eventosContainer');

            eventos
                .filter(evento => evento.activo)
                .forEach(function (evento) {

                    const tarjetaEvento = `

            <div class="event-item">

                <h3>
                    ${evento.titulo} - ${evento.tematica}
                </h3>

                <p class="event-date">
                    Fecha: ${evento.fecha}
                </p>

                <p class="event-time">
                    Horario: ${evento.horario}
                </p>

                <p>
                    <strong>Aportación:</strong>
                    ${evento.aportacion}
                    (${evento.descripcion})
                </p>

                <a
                    href="${evento.registro}"
                    target="_blank"
                    class="btn btn-register">

                    Registrarme al Evento

                </a>

            </div>

        `;

                    containerEventos.append(
                        tarjetaEvento
                    );

                });

        })

        .fail(function () {

            console.error(
                'No se pudo cargar eventos.json'
            );

        });*/

        async function cargarEventos() {

    const {
        data: eventos,
        error
    } = await supabaseClient

        .from('eventos')

        .select('*');

    if (error) {

        console.error(error);

        return;

    }

    const containerEventos =
        $('#eventosContainer');

    containerEventos.empty();

    eventos

        .filter(evento => evento.activo)

        .forEach(function (evento) {

            const tarjetaEvento = `

                <div class="event-item">

                    <h3>

                        ${evento.titulo}
                        -
                        ${evento.tematica}

                    </h3>

                    <p class="event-date">

                        Fecha:
                        ${evento.fecha}

                    </p>

                    <p class="event-time">

                        Horario:
                        ${evento.horario}

                    </p>

                    <p>

                        <strong>
                            Aportación:
                        </strong>

                        ${evento.aportacion}

                        (${evento.descripcion})

                    </p>

                    <a

                        href="${evento.registro}"

                        target="_blank"

                        class="btn btn-register">

                        Registrarme al Evento

                    </a>

                </div>

            `;

            containerEventos.append(
                tarjetaEvento
            );

        });

}

cargarEventos();
});