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

    $('#searchGame').on(
        'keyup',
        function () {
            const value =
                $(this)
                    .val()
                    .toLowerCase();

            $('#ludotecaContainer .game-card')
                .each(function () {
                    const completeText =
                        $(this)
                            .text()
                            .toLowerCase();

                    $(this).toggle(
                        completeText.includes(
                            value
                        )
                    );
                });
        }
    );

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
                        <div class="game-card">
                            <img
                                src="${escapeHtml(image)}"
                                alt="${escapeHtml(
                                    game.nombre
                                )}"
                                class="game-image">

                            <strong>
                                ${escapeHtml(
                                    game.nombre
                                )}
                            </strong>

                            <div class="game-meta">
                                👥 Jugadores:
                                ${escapeHtml(
                                    game.jugadores
                                )}
                            </div>

                            <div class="game-meta">
                                ⏱️ Duración:
                                ${escapeHtml(
                                    game.duracion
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
            const {
                data: events,
                error
            } = await supabaseClient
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
                .eq(
                    'activo',
                    true
                )
                .order(
                    'id',
                    {
                        ascending: true
                    }
                );

            if (error) {
                throw error;
            }

            container.empty();

            if (
                !events ||
                !events.length
            ) {
                showEventsMessage(
                    'Por el momento no hay eventos abiertos. Vuelve a consultar próximamente.'
                );

                return;
            }

            events.forEach(
                function (event) {
                    const registrationUrl =
                        buildRegistrationUrl(
                            event.id
                        );

                    const title =
                        event.titulo ||
                        'Evento JuegAgs';

                    const theme =
                        event.tematica
                            ? ` - ${event.tematica}`
                            : '';

                    const date =
                        event.fecha ||
                        'Por confirmar';

                    const schedule =
                        event.horario ||
                        'Por confirmar';

                    const contribution =
                        event.aportacion ||
                        'Por confirmar';

                    const capacity =
                        event.cupo_maximo ??
                        'Por confirmar';

                    const description =
                        event.descripcion ||
                        '';
                    const imageUrl = getEventImageUrl(event.imagen_path);

                    const eventCard = `
                        <div class="event-item">
                            ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="Imagen del evento ${escapeHtml(title)}" class="event-image">` : ''}
                            <h3>
                                ${escapeHtml(title)}
                                ${escapeHtml(theme)}
                            </h3>

                            <p class="event-date">
                                <strong>Fecha:</strong>
                                ${escapeHtml(date)}
                            </p>

                            <p class="event-time">
                                <strong>Horario:</strong>
                                ${escapeHtml(schedule)}
                            </p>

                            <p>
                                <strong>Aportación:</strong>
                                ${escapeHtml(
                                    contribution
                                )}
                            </p>

                            <p>
                                <strong>Cupo máximo:</strong>
                                ${escapeHtml(
                                    capacity
                                )}
                            </p>

                            ${
                                description
                                    ? `
                                        <p>
                                            ${escapeHtml(
                                                description
                                            )}
                                        </p>
                                    `
                                    : ''
                            }

                            <a
                                href="${escapeHtml(
                                    registrationUrl
                                )}"
                                class="btn btn-register">
                                Registrarme al evento
                            </a>
                        </div>
                    `;

                    container.append(
                        eventCard
                    );
                }
            );

        } catch (error) {
            console.error(
                'No se pudieron cargar los eventos:',
                error
            );

            showEventsMessage(
                'No fue posible cargar los eventos. Inténtalo nuevamente más tarde.'
            );
        }
    }

    loadEvents();
});