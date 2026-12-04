initResumeEditor({
    templateNum: 7,
    storageKey: 'profile_canvas_state_t7',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        const accent = data.accentDark || '#2F4C32';

        const esc = v => String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        // Estimate wrapped text height so the header divider can move down
        // when the profile summary becomes longer.
        const estimateTextHeight = (value, width, size, lineHeight = 1.45) => {
            const text = String(value || '');
            if (!text.trim()) return 0;

            const charsPerLine = Math.max(
                15,
                Math.floor(width / (size * 0.52))
            );

            let totalLines = 0;

            text.split('\n').forEach(paragraph => {
                const words = paragraph.split(/\s+/).filter(Boolean);
                let currentLine = '';

                if (!words.length) {
                    totalLines++;
                    return;
                }

                words.forEach(word => {
                    const next = currentLine
                        ? currentLine + ' ' + word
                        : word;

                    if (next.length > charsPerLine && currentLine) {
                        totalLines++;
                        currentLine = word;
                    } else {
                        currentLine = next;
                    }
                });

                if (currentLine) totalLines++;
            });

            return totalLines * size * lineHeight;
        };

        // ==========================================
        // SECTION ORDER
        // ==========================================

        const movableSections = [
            'sec-work',
            'sec-edu',
            'sec-cert',
            'sec-awards',
            'sec-languages',
            'sec-skills',
            'sec-custom'
        ];

        const defaultOrder = [
            'sec-work',
            'sec-edu',
            'sec-cert',
            'sec-awards',
            'sec-languages',
            'sec-skills',
            'sec-custom'
        ];

        const savedOrder = Array.isArray(data.sectionOrder)
            ? data.sectionOrder
            : [];

        const orderedSections = [
            ...new Set(
                savedOrder.filter(id => movableSections.includes(id))
            ),
            ...defaultOrder.filter(id => !savedOrder.includes(id))
        ];

        // ==========================================
        // SECTION COLUMNS
        // ==========================================

        const defaultColumns = {
            'sec-work': 'main',
            'sec-edu': 'main',
            'sec-cert': 'main',
            'sec-awards': 'main',
            'sec-languages': 'side',
            'sec-skills': 'side',
            'sec-custom': 'main'
        };

        const columns = { ...defaultColumns };

        if (data.sectionColumns && typeof data.sectionColumns === 'object') {
            Object.keys(defaultColumns).forEach(id => {
                const value = data.sectionColumns[id];

                if (value === 'side' || value === 'main') {
                    columns[id] = value;
                } else if (value === 'left') {
                    columns[id] = 'side';
                } else if (value === 'right') {
                    columns[id] = 'main';
                }
            });
        }

        // ==========================================
        // COLUMN-AWARE SECTION HEADING
        // ==========================================

        const secHead = (title, sectionId) => {
            const isSidebar = columns[sectionId] === 'side';

            if (isSidebar) {
                return `
                    <div style="
                        text-align:left;
                        font-size:${fontSize + 5}px;
                        font-weight:bold;
                        margin-bottom:10px;
                        border-bottom:2px solid ${accent};
                        padding-bottom:4px;
                    ">
                        ${title}
                    </div>
                `;
            }

            return `
                <div style="
                    text-align:center;
                    margin-bottom:12px;
                ">
                    <div style="
                        font-size:${fontSize + 6}px;
                        font-weight:bold;
                        border-bottom:2px solid ${accent};
                        display:inline-block;
                        padding-bottom:3px;
                    ">
                        ${title}
                    </div>
                </div>
            `;
        };

        // ==========================================
        // SECTION RENDERERS
        // ==========================================

        const renderers = {

            // --------------------------------------
            // SKILLS
            // --------------------------------------

            'sec-skills': () => {
                const skills = (data.skills || '')
                    .split(',')
                    .map(s => s.trim())
                    .filter(Boolean);

                if (!skills.length) return '';

                let html = secHead('Skills', 'sec-skills');

                html += `
                    <div style="
                        font-size:${fontSize + 1}px;
                        line-height:1.5;
                    ">
                `;

                skills.forEach(s => {
                    html += `
                        <div style="
                            display:flex;
                            gap:8px;
                            margin-bottom:3px;
                        ">
                            <span>•</span>
                            <span>${esc(s)}</span>
                        </div>
                    `;
                });

                html += `</div><div style="height:20px;"></div>`;

                return html;
            },

            // --------------------------------------
            // LANGUAGES
            // --------------------------------------

            'sec-languages': () => {
                const languages = (data.languages || [])
                    .filter(l => l && l.name);

                if (!languages.length) return '';

                let html = secHead('Language’s', 'sec-languages');

                languages.forEach(l => {
                    html += `
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            gap:4px 8px;
                            align-items:baseline;
                            font-size:${fontSize + 1}px;
                            margin-bottom:6px;
                        ">
                            <span>${esc(l.name)}</span>

                            ${l.level
                                ? `<span style="
                                        font-size:${fontSize}px;
                                        opacity:0.8;
                                    ">(${esc(l.level)})</span>`
                                : ''
                            }
                        </div>
                    `;
                });

                return html + `<div style="height:20px;"></div>`;
            },

            // --------------------------------------
            // EDUCATION
            // --------------------------------------

            'sec-edu': () => {
                if (!data.edu || !data.edu.length) return '';

                let html = secHead('Education', 'sec-edu');

                data.edu.forEach(e => {
                    if (!e.school) return;

                    html += `
                        <div style="margin-bottom:10px;">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                gap:4px 14px;
                                font-size:${fontSize + 2}px;
                                margin-bottom:2px;
                            ">
                                <span>${esc(e.school)}</span>
                                <span style="opacity:0.8;">
                                    ${esc(e.year)}
                                </span>
                            </div>

                            ${e.course
                                ? `<div style="font-size:${fontSize + 1}px;">
                                        ${esc(e.course)}
                                    </div>`
                                : ''
                            }
                        </div>
                    `;
                });

                return html;
            },

            // --------------------------------------
            // WORK EXPERIENCE
            // --------------------------------------

            'sec-work': () => {
                if (!data.work || !data.work.length) return '';

                let html = secHead(
                    'Work Experience’s',
                    'sec-work'
                );

                data.work.forEach(w => {
                    if (!w.title) return;

                    html += `
                        <div style="margin-bottom:12px;">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                gap:4px 14px;
                                font-size:${fontSize + 2}px;
                                margin-bottom:4px;
                            ">
                                <span>
                                    ${esc(w.title)}
                                    ${w.company ? ' | ' + esc(w.company) : ''}
                                </span>

                                <span style="opacity:0.8;">
                                    ${esc(w.duration)}
                                </span>
                            </div>
                    `;

                    if (w.desc) {
                        html += `
                            <div style="
                                font-size:${fontSize + 1}px;
                                line-height:1.35;
                            ">
                        `;

                        w.desc.split('\n')
                            .filter(Boolean)
                            .forEach(line => {
                                html += `
                                    <div style="
                                        display:flex;
                                        gap:8px;
                                        margin-bottom:2px;
                                    ">
                                        <span>•</span>
                                        <span>${esc(line)}</span>
                                    </div>
                                `;
                            });

                        html += `</div>`;
                    }

                    html += `</div>`;
                });

                return html;
            },

            // --------------------------------------
            // AWARDS
            // --------------------------------------

            'sec-awards': () => {
                if (!data.awards || !data.awards.length) return '';

                let html = secHead(
                    'Awards and Achievement',
                    'sec-awards'
                );

                data.awards.forEach(a => {
                    if (!a.name) return;

                    html += `
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            gap:4px 14px;
                            font-size:${fontSize + 2}px;
                            margin-bottom:8px;
                        ">
                            <span>
                                ${esc(a.name)}

                                ${a.issuer
                                    ? '<br><span style="font-size:' +
                                        fontSize + 'px;">' +
                                        esc(a.issuer) +
                                        '</span>'
                                    : ''
                                }
                            </span>

                            <span style="opacity:0.8;">
                                ${esc(a.year)}
                            </span>
                        </div>
                    `;
                });

                return html;
            },

            // --------------------------------------
            // CERTIFICATIONS
            // --------------------------------------

            'sec-cert': () => {
                if (!data.certifications || !data.certifications.length) {
                    return '';
                }

                let html = secHead(
                    'Certification',
                    'sec-cert'
                );

                data.certifications.forEach(c => {
                    if (!c.name) return;

                    html += `
                        <div style="margin-bottom:8px;">
                            <div style="
                                font-size:${fontSize + 2}px;
                                font-weight:bold;
                            ">
                                ${esc(c.name)}
                            </div>

                            ${c.org
                                ? `<div style="font-size:${fontSize + 1}px;">
                                        ${esc(c.org)}
                                    </div>`
                                : ''
                            }

                            ${c.date
                                ? `<div style="font-size:${fontSize + 1}px;">
                                        ${esc(c.date)}
                                    </div>`
                                : ''
                            }
                        </div>
                    `;
                });

                return html;
            },

            // --------------------------------------
            // CUSTOM SECTIONS
            // --------------------------------------

            'sec-custom': () => {
                return (data.customSections || []).map(sec => {
                    const items = (sec.entries || [])
                        .filter(e => e && String(e).trim());

                    if (!items.length) return '';

                    return secHead(
                        esc(sec.name),
                        'sec-custom'
                    ) +
                        items.map(i => `
                            <div style="
                                display:flex;
                                gap:8px;
                                margin-bottom:3px;
                                font-size:${fontSize + 1}px;
                                line-height:1.35;
                            ">
                                <span>•</span>
                                <span>${esc(i)}</span>
                            </div>
                        `).join('') +
                        `<div style="height:10px;"></div>`;
                }).join('');
            }
        };

        // ==========================================
        // DECORATIVE CIRCLE AND PHOTO
        // Moved toward the upper-left corner.
        // ==========================================

        const PHOTO_SIZE = 160;
        // Center the photo/circle on the page's upper-left edge.
        // This leaves half of the circular decoration outside the page.
        const PHOTO_LEFT = -80;
        const PHOTO_TOP = 15;

        const CIRCLE_SIZE = PHOTO_SIZE + 30;
        const CIRCLE_LEFT = -95;
        const CIRCLE_TOP = 0;

        buildHtmlElement({
            left: CIRCLE_LEFT,
            top: CIRCLE_TOP,
            width: CIRCLE_SIZE,
            height: CIRCLE_SIZE,
            html: `
                <div style="
                    width:${CIRCLE_SIZE}px;
                    height:${CIRCLE_SIZE}px;
                    background:${accent};
                    border-radius:50%;
                "></div>
            `
        });

        // ==========================================
        // FIXED PHOTO
        // ==========================================

        if (data.photo) {
            buildImageElement({
                src: data.photo,
                left: PHOTO_LEFT,
                top: PHOTO_TOP,
                width: PHOTO_SIZE,
                height: PHOTO_SIZE,
                borderRadius: '50%'
            });
        }

        // ==========================================
        // FIXED NAME, JOB TITLE, AND SUMMARY
        // ==========================================

        const headerTop = 40;
        const headerLeft = 230;
        const headerWidth = 520;

        const nameHeight = fontSize * 2.2 * 1.15;
        const jobTitleHeight = (fontSize + 3) * 1.3;

        const summaryHeight = data.summary
            ? estimateTextHeight(
                data.summary,
                headerWidth - 40,
                fontSize + 1,
                1.45
            )
            : 0;

        const headerHeight =
            nameHeight +
            6 +
            jobTitleHeight +
            12 +
            (data.summary ? summaryHeight + 10 : 0);

        const header = `
            <div style="
                margin-left:20px;
                width:calc(100% - 20px);
                box-sizing:border-box;
                text-align:left;
                overflow-wrap:anywhere;
                word-wrap:break-word;
                word-break:break-word;
            ">
                <div style="
                    font-family:'Playfair Display',serif;
                    font-size:${fontSize * 2.2}px;
                    font-weight:700;
                    text-transform:uppercase;
                    margin-bottom:6px;
                    line-height:1.15;
                ">
                    ${esc(data.name)}
                </div>

                <div style="
                    font-size:${fontSize + 3}px;
                    margin-bottom:12px;
                    line-height:1.3;
                ">
                    ${esc(data.jobtitle)}
                </div>

                ${data.summary
                    ? `<div style="
                            font-size:${fontSize + 1}px;
                            line-height:1.45;
                            text-align:left;
                            white-space:pre-wrap;
                            overflow-wrap:anywhere;
                        ">
                            ${esc(data.summary)}
                        </div>`
                    : ''
                }
            </div>
        `;

        buildHtmlElement({
            left: headerLeft,
            top: headerTop,
            width: headerWidth,
            height: headerHeight,
            html: header
        });

        // ==========================================
        // DYNAMIC HORIZONTAL DIVIDER
        // Moves down when the summary needs more room.
        // ==========================================

        const dividerTop = Math.max(
            280,
            headerTop + headerHeight + 20
        );

        buildHtmlElement({
            left: 0,
            top: dividerTop,
            width: 794,
            height: 1,
            html: `
                <div style="
                    width:794px;
                    height:1px;
                    background:#E5E7EB;
                "></div>
            `
        });

        // All content below the header begins after the divider.
        const contentTop = dividerTop + 20;

        // ==========================================
        // FIXED CONTACT INFORMATION
        // ==========================================

        let side = `
            <div style="
                padding-right:10px;
                box-sizing:border-box;
            ">
        `;

        const contacts = [
            data.email,
            data.phone,
            data.location
        ].filter(Boolean);

        if (contacts.length) {
            side += `<div style="margin-bottom:30px;">`;

            contacts.forEach(c => {
                side += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:12px;
                        margin-bottom:12px;
                    ">
                        <div style="
                            width:28px;
                            height:28px;
                            background:#ccc;
                            border-radius:50%;
                            flex-shrink:0;
                        "></div>

                        <div style="
                            font-size:${fontSize}px;
                            margin-top:5px;
                            word-break:break-word;
                            min-width:0;
                        ">
                            ${esc(c)}
                        </div>
                    </div>
                `;
            });

            side += `</div>`;
        }

        // ==========================================
        // FIXED VERTICAL DIVIDER
        // ==========================================

        buildHtmlElement({
            left: 310,
            top: contentTop,
            width: 2,
            height: Math.max(0, 1123 - contentTop),
            html: `
                <div style="
                    width:1px;
                    height:100%;
                    min-height:1px;
                    background:#111;
                "></div>
            `
        });

        // ==========================================
        // RENDER AND DISTRIBUTE MOVABLE SECTIONS
        // ==========================================

        const sideSections = [];
        const mainSections = [];

        orderedSections.forEach(id => {
            const renderer = renderers[id];

            if (!renderer) return;

            const html = renderer();

            if (!html) return;

            if (columns[id] === 'side') {
                sideSections.push(html);
            } else {
                mainSections.push(html);
            }
        });

        // ==========================================
        // BUILD SIDEBAR
        // ==========================================

        side += sideSections.join('');
        side += `</div>`;

        buildHtmlElement({
            left: 50,
            top: contentTop,
            width: 240,
            html: side
        });

        // ==========================================
        // BUILD MAIN COLUMN
        // ==========================================

        let main = `
            <div style="
                padding-left:20px;
                box-sizing:border-box;
            ">
        `;

        main += mainSections.join('');
        main += `</div>`;

        buildHtmlElement({
            left: 340,
            top: contentTop,
            width: 420,
            html: main
        });
    }
});