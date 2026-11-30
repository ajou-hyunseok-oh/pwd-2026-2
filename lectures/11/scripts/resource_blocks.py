"""Editable diagram, flow chart, sequence diagram, and note renderers for Week 11."""

from html import escape
from pathlib import Path


def render_resource(item, key, tr):
    kind = item['kind']

    if kind == 'resource-registrars':
        head = ''.join(tr(f'{key}_h{i}', cell, 'th', attrs=' scope="col"')
                       for i, cell in enumerate(item['head']))
        rows = []
        for i, (name, logo, url, detail) in enumerate(item['rows']):
            assert (Path(__file__).resolve().parents[1] / logo).is_file(), logo
            label = tr(f'{key}_{i}_name', name, 'span')
            link = (f'<a class="w11-registrar-link" href="{escape(url, quote=True)}">'
                    f'<img src="{escape(logo, quote=True)}" alt="">{label}</a>')
            description = tr(f'{key}_{i}_detail', detail, 'td')
            rows.append(f'<tr><th scope="row">{link}</th>{description}</tr>')
        return ('<table class="wd-lesson-table w11-registrars"><thead><tr>' + head +
                '</tr></thead><tbody>' + ''.join(rows) + '</tbody></table>')
    if kind == 'resource-row':
        parts = ['<div class="w11-resource-row">']
        for i, column in enumerate(item['columns']):
            parts.append('<div class="w11-resource-column">')
            for j, child in enumerate(column):
                markup = render_resource(child, f'{key}_{i}_{j}', tr)
                assert markup is not None, child['kind']
                parts.append(markup)
            parts.append('</div>')
        return '\n'.join(parts + ['</div>'])

    if kind == 'resource-link':
        href = escape(item['url'], quote=True)
        link = tr(key + '_link', item['label'], 'a', attrs=f' href="{href}"')
        detail = tr(key + '_detail', item['detail'], 'p')
        return f'<div class="w11-resource-link">{link}{detail}</div>'

    if kind == 'resource-note':
        return tr(key, item['text'], 'p', 'w11-caption w11-resource-note')

    if kind == 'resource-branches':
        parts = [
            '<figure class="w11-branches"><div class="w11-branch-root">',
            tr(key + '_title', item['title'], 'strong'),
            tr(key + '_body', item['body']),
            '</div><div class="w11-branch-children">',
        ]
        for i, child in enumerate(item['children']):
            parts += [
                '<div class="w11-branch-child">',
                tr(f'{key}_{i}_title', child['title'], 'strong'),
                tr(f'{key}_{i}_body', child['body']),
                '</div>',
            ]
        caption = tr(key + '_caption', item['caption'], 'figcaption', 'w11-caption') if item.get('caption') else ''
        return '\n'.join(parts + ['</div>', caption, '</figure>'])

    if kind == 'resource-flow':
        parts = ['<figure class="w11-flow"><ol>']
        for i, step in enumerate(item['items']):
            parts += ['<li>', tr(f'{key}_{i}_title', step['title'], 'strong'), tr(f'{key}_{i}_body', step['body']), '</li>']
        caption = tr(key + '_caption', item['caption'], 'figcaption', 'w11-caption') if item.get('caption') else ''
        return '\n'.join(parts + ['</ol>', caption, '</figure>'])

    if kind != 'resource-sequence':
        return None

    actors, rows = item['actors'], item['rows']
    count = len(actors)
    assert 2 <= count <= 4
    position = lambda index: 12 + index * 76 / (count - 1)
    parts = [f'<figure class="w11-sequence" data-actors="{count}">', '<div class="w11-actors">']
    for i, actor in enumerate(actors):
        parts.append(tr(f'{key}_actor{i}', actor, 'p', 'w11-actor', f' style="left:{position(i):g}%"'))
    parts.append('</div><div class="w11-sequence-track">')
    for i in range(count):
        parts.append(f'<div class="w11-lifeline" style="left:{position(i):g}%" aria-hidden="true"></div>')
    parts.append('<ol class="w11-messages">')
    for i, row in enumerate(rows):
        start, end = row['from'], row['to']
        assert 0 <= start < count and 0 <= end < count
        note = start == end
        route = tuple(actors[start][lang] if note else actors[start][lang] + ' → ' + actors[end][lang] for lang in range(2))
        focus = ' w11-message--focus' if row.get('focus') else ''
        parts.append('<li>')
        parts.append(tr(f'{key}_route{i}', route, 'p', 'w11-mobile-route'))
        if note:
            anchor = 'left:0' if start == 0 else 'right:0' if start == count - 1 else 'left:30%'
            width = 46 if count == 2 else 38
            cls = 'w11-local' + focus
            parts.append(tr(f'{key}_row{i}', row['text'], 'p', cls, f' style="{anchor};width:{width}%"'))
        else:
            left = min(position(start), position(end))
            width = abs(position(start) - position(end))
            direction = 'right' if end > start else 'left'
            reply = ' w11-message--reply' if row.get('reply') else ''
            parts.append(f'<div class="w11-message w11-message--{direction}{focus}{reply}" style="left:{left:g}%;width:{width:g}%">')
            parts.append(tr(f'{key}_row{i}', row['text'], 'p', 'w11-message-text'))
            parts.append('<span class="w11-message-line" aria-hidden="true"></span></div>')
        parts.append('</li>')
    caption = tr(key + '_caption', item['caption'], 'figcaption', 'w11-caption') if item.get('caption') else ''
    parts += ['</ol></div>', caption, '</figure>']
    return '\n'.join(parts)
