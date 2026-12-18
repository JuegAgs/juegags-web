$(document).ready(function () {
    const supabaseUrl =
        'https://jodnxiieuhtonqarphmp.supabase.co';

    const supabaseKey =
        'sb_publishable_yM3wjR1uL0cVVXkvqieBdw_DiP9buj4';

    const supabaseClient =
        window.supabase.createClient(
            supabaseUrl,
            supabaseKey
        );

    function escapeHtml(value) {
        return String(value ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    function formatoRango(valor, textoVacio) {
        if (valor === null || valor === undefined) return textoVacio;
        const texto = String(valor).trim();
        if (!texto || texto === '0' || texto === '0 min') return textoVacio;
        const partes = texto.match(/^(\d+)\s*-\s*(\d+)\s*(.*)$/);
        if (partes) {
            if (partes[1] === '0' && partes[2] === '0') return textoVacio;
            if (partes[1] === partes[2]) {
                return partes[3] ? partes[1] + ' ' + partes[3] : partes[1];
            }
        }
        return texto;
    }

    function normalizarTexto(valor) {
        return String(valor ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function actualizarBusquedaLudoteca() {
        const termino = normalizarTexto($('#searchGame').val()).trim();
        const tarjetas = $('#ludotecaContainer .game-card');
        const total = tarjetas.length;
        let visibles = 0;
        tarjetas.each(function () {
            const nombre = $(this).attr('data-search-name') || '';
            const coincide = normalizarTexto(nombre).includes(termino);
            $(this).toggle(coincide);
            if (coincide) visibles++;
        });
        $('#gamesCount').text(
            termino
                ? `🎲 ${visibles} juego${visibles === 1 ? '' : 's'} encontrado${visibles === 1 ? '' : 's'}`
                : `🎲 ${total} juegos registrados`
        );
        $('#sinResultados').toggle(total > 0 && visibles === 0);
    }

    function getEventImageUrl(path) {
        if (!path) return '';
        return supabaseClient.storage.from('imagenes-eventos').getPublicUrl(path).data.publicUrl;
    }

    function buildRegistrationUrl(eventId) {
        const url =
            new URL(
                './registro.html',
                window.location.href
            );

        url.searchParams.set(
            'evento',
            String(eventId)
        );

        return url.href;
    }

    function showEventsMessage(message) {
        const container =
            $('#eventosContainer');

        container.html(`
            <div class="empty-state">
                <p>${escapeHtml(message)}</p>
            </div>
        `);
    }

    // =====================================================
    // 1. NAVEGACIÓN
    // =====================================================

    $('.nav-link').click(function () {
        const target =
            $(this).data('target');

        if (!target) {
            return;
        }

        $('.nav-link')
            .removeClass('active');

        $(this)
            .addClass('active');

        $('.section-panel')
            .removeClass('active');

        $('#' + target)
            .addClass('active');
    });

    // =====================================================
    // 2. BÚSQUEDA DE LA LUDOTECA
    // =====================================================

    $('#searchGame').on('input', actualizarBusquedaLudoteca);

    // =====================================================
    // 3. PREGUNTAS FRECUENTES
    // =====================================================

    $('.qa-question').click(function () {
        $(this)
            .next('.qa-answer')
            .slideToggle(300);
    });

    // =====================================================
    // 4. CUMPLEAÑOS
    // =====================================================

    const birthdayBanner =
        $('.birthday-ticker');

    function showNoBirthdaysMessage() {
        birthdayBanner
            .text(
                '🎂 Hoy no tenemos cumpleañeros en la comunidad, ¡pero ven a pasar un gran rato! 🎲'
            )
            .removeAttr('hidden')
            .show();
    }

    if (birthdayBanner.length) {
        birthdayBanner
            .hide()
            .empty();

        const currentDate =
            new Date();

        const month =
            String(
                currentDate.getMonth() + 1
            ).padStart(
                2,
                '0'
            );

        const day =
            String(
                currentDate.getDate()
            ).padStart(
                2,
                '0'
            );

        const currentDateKey =
            `${month}-${day}`;

        $.getJSON(
            `./data/cumpleanos.json?v=${Date.now()}`
        )
            .done(function (
                communityBirthdays
            ) {
                const birthdayList =
                    communityBirthdays[
                        currentDateKey
                    ];

                if (
                    !Array.isArray(
                        birthdayList
                    ) ||
                    birthdayList.length === 0
                ) {
                    showNoBirthdaysMessage();
                    return;
                }

                const cleanNames =
                    birthdayList
                        .map(function (name) {
                            return String(
                                name || ''
                            ).trim();
                        })
                        .filter(Boolean);

                if (!cleanNames.length) {
                    showNoBirthdaysMessage();
                    return;
                }

                const birthdayNames =
                    new Intl.ListFormat(
                        'es-MX',
                        {
                            style: 'long',
                            type: 'conjunction'
                        }
                    ).format(
                        cleanNames
                    );

                birthdayBanner
                    .text(
                        `🎉 ¡Muchas felicidades a ${birthdayNames} de la comunidad por su cumpleaños! 🎂`
                    )
                    .removeAttr('hidden')
                    .show();
            })
            .fail(function (
                request,
                status,
                error
            ) {
                console.error(
                    'No se pudo cargar cumpleaños:',
                    status,
                    error
                );

                birthdayBanner
                    .text(
                        '🎂 Hoy no pudimos consultar los cumpleaños, pero te invitamos a pasar un gran rato con la comunidad. 🎲'
                    )
                    .removeAttr('hidden')
                    .show();
            });
    }

    // =====================================================
    // 5. LUDOTECA
    // =====================================================

    $.getJSON(
        './data/games.json'
    )
        .done(function (games) {
            const container =
                $('#ludotecaContainer');

            container.empty();

            $('#gamesCount').text(
                `🎲 ${games.length} juegos registrados`
            );

            games.forEach(
                function (game) {
                    const owners =
                        Array.isArray(
                            game.duenos
                        )
                            ? game.duenos
                                  .map(
                                      escapeHtml
                                  )
                                  .join(', ')
                            : 'Sin información';

                    const image =
                        game.imagen ||
                        './assets/images/no-image.jpg';

                    container.append(`
                        <div class="game-card" data-search-name="${escapeHtml(game.nombre)}">
                            <img
                                src="${escapeHtml(image)}"
                                alt="${escapeHtml(
                                    game.nombre
                                )}"
                                class="game-image" loading="lazy" onerror="this.onerror=null;this.style.display='none';">

                            <strong>
                                ${escapeHtml(
                                    game.nombre
                                )}
                            </strong>

                            <div class="game-meta">
                                👥 Jugadores:
                                ${escapeHtml(
                                    formatoRango(game.jugadores, 'Jugadores no registrados')
                                )}
                            </div>

                            <div class="game-meta">
                                ⏱️ Duración:
                                ${escapeHtml(
                                    formatoRango(game.duracion, 'Duración no registrada')
                                )}
                            </div>

                            <div class="game-meta">
                                📅 Año:
                                ${escapeHtml(
                                    game.anio
                                )}
                            </div>

                            <div class="game-meta">
                                👤 Propietarios:
                                ${owners}
                            </div>
                        </div>
                    `);
                }
            );
            if (!$('#sinResultados').length) {
                container.after(
                    '<div id="sinResultados" class="empty-state" style="display:none;" role="status">' +
                    'No encontramos juegos con ese nombre. Prueba con otro nombre.' +
                    '</div>'
                );
            }
            actualizarBusquedaLudoteca();
        })
        .fail(function () {
            console.error(
                'No se pudo cargar games.json.'
            );

            $('#ludotecaContainer')
                .html(`
                    <div class="empty-state">
                        <p>
                            No fue posible cargar la ludoteca.
                        </p>
                    </div>
                `);
        });

    // =====================================================
    // 6. EVENTOS DESDE SUPABASE
    // =====================================================

    async function loadEvents() {
        const container =
            $('#eventosContainer');

        container.html(`
            <div class="empty-state">
                <p>Cargando eventos...</p>
            </div>
        `);

        try {
            const [eventsResult, availabilityResult] = await Promise.all([
                supabaseClient
                    .from('eventos')
                    .select(`
                        id,
                        activo,
                        titulo,
                        tematica,
                        fecha,
                        horario,
                        aportacion,
                        cupo_maximo,
                        descripcion,
                        imagen_path
                    `)
                    .eq('activo', true)
                    .order('id', { ascending: true }),
                supabaseClient.rpc('obtener_disponibilidad_eventos')
            ]);

            if (eventsResult.error) throw eventsResult.error;
            if (availabilityResult.error) throw availabilityResult.error;

            const availabilityByEvent = new Map(
                (availabilityResult.data || []).map(function (item) {
                    return [String(item.evento_id), item];
                })
            );
            const events = eventsResult.data || [];
            container.empty();

            if (!events.length) {
                showEventsMessage(
                    'Por el momento no hay eventos abiertos. Vuelve a consultar próximamente.'
                );
                return;
            }

            events.forEach(function (event) {
                const availability = availabilityByEvent.get(String(event.id)) || {};
                const registrationUrl = buildRegistrationUrl(event.id);
                const title = event.titulo || 'Evento JuegAgs';
                const theme = event.tematica ? ` - ${event.tematica}` : '';
                const date = event.fecha || 'Por confirmar';
                const schedule = event.horario || 'Por confirmar';
                const contribution = event.aportacion || 'Por confirmar';
                const capacity = event.cupo_maximo ?? 'Por confirmar';
                const description = event.descripcion || '';
                const imageUrl = getEventImageUrl(event.imagen_path);
                const isFull = Boolean(availability.cupo_lleno);
                const availablePlaces = availability.lugares_disponibles;
                const availabilityText = Number.isFinite(Number(availablePlaces))
                    ? isFull
                        ? 'Cupo lleno'
                        : `${availablePlaces} lugares disponibles`
                    : 'Disponibilidad por confirmar';
                const registrationControl = isFull
                    ? `<button type="button" class="btn btn-register" disabled>Inscripciones cerradas</button>`
                    : `<a href="${escapeHtml(registrationUrl)}" class="btn btn-register">Registrarme al evento</a>`;

                const eventCard = `
                    <div class="event-item">
                        ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="Imagen del evento ${escapeHtml(title)}" class="event-image">` : ''}
                        <h3>${escapeHtml(title)} ${escapeHtml(theme)}</h3>
                        <p class="event-date"><strong>Fecha:</strong> ${escapeHtml(date)}</p>
                        <p class="event-time"><strong>Horario:</strong> ${escapeHtml(schedule)}</p>
                        <p><strong>Aportación:</strong> ${escapeHtml(contribution)}</p>
                        <p><strong>Cupo máximo:</strong> ${escapeHtml(capacity)}</p>
                        <p class="event-availability ${isFull ? 'full' : ''}">${escapeHtml(availabilityText)}</p>
                        ${description ? `<p>${escapeHtml(description)}</p>` : ''}
                        ${registrationControl}
                    </div>
                `;
                container.append(eventCard);
            });
        } catch (error) {
            console.error('No se pudieron cargar los eventos:', error);
            showEventsMessage(
                'No fue posible cargar los eventos. Inténtalo nuevamente más tarde.'
            );
        }
    }

    loadEvents();
});