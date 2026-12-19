const API_URL = '/graphql';
const SAMPLE_FIELDS =
  'id title description status properties collectedAt sector';
const GRAPHQL_ENUM_VALUES = {
  status: {
    QUARANTINED: 'Quarantined',
    SCANNING: 'Scanning',
    CATALOGED: 'Cataloged',
    DECOMMISSIONED: 'Decommissioned',
  },
  property: {
    RADIOACTIVE: 'Radioactive',
    ORGANIC: 'Organic',
    CRYSTALLINE: 'Crystalline',
    VOLATILE: 'Volatile',
  },
  sector: {
    CRATER_NORTE: 'Cráter Norte',
    SUBSUELO_ALPHA: 'Subsuelo Alpha',
    ZONA_ABISAL: 'Zona Abisal',
  },
};

const sampleForm = document.querySelector('#sample-form');
const sampleList = document.querySelector('#sample-list');
const sampleCount = document.querySelector('#sample-count');
const notice = document.querySelector('#notice');
const formHeading = document.querySelector('#form-heading');
const formIndex = document.querySelector('#form-index');
const submitLabel = document.querySelector('#submit-label');
const cancelEditButton = document.querySelector('#cancel-edit');
const submitButton = sampleForm.querySelector('button[type="submit"]');
const apiButtons = [...document.querySelectorAll('.api-option')];

let activeApi = 'rest';
let editingId = null;
let loadSequence = 0;

function showNotice(message = '', isError = false) {
  notice.textContent = message;
  notice.classList.toggle('error', isError);
}

async function requestGraphQL(query, variables = {}) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const result = await response.json();

  if (!response.ok || result.errors?.length) {
    throw new Error(
      result.errors?.map((error) => error.message).join('; ') ||
        `La API respondió con estado ${response.status}.`,
    );
  }

  return result.data;
}

async function requestRest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const result = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    const message = result?.message;
    throw new Error(
      Array.isArray(message)
        ? message.join('; ')
        : message || `La API respondió con estado ${response.status}.`,
    );
  }

  return result;
}

function normalizeGraphQLSample(sample) {
  return {
    ...sample,
    status: GRAPHQL_ENUM_VALUES.status[sample.status] ?? sample.status,
    properties: sample.properties.map(
      (property) => GRAPHQL_ENUM_VALUES.property[property] ?? property,
    ),
    sector: GRAPHQL_ENUM_VALUES.sector[sample.sector] ?? sample.sector,
  };
}

function toGraphQLInput(payload) {
  const enumName = (values, value) =>
    Object.keys(values).find((key) => values[key] === value);
  return {
    ...payload,
    status: enumName(GRAPHQL_ENUM_VALUES.status, payload.status),
    properties: payload.properties.map((property) =>
      enumName(GRAPHQL_ENUM_VALUES.property, property),
    ),
    sector: enumName(GRAPHQL_ENUM_VALUES.sector, payload.sector),
  };
}

function makeTag(text, className = 'tag') {
  const tag = document.createElement('span');
  tag.className = className;
  tag.textContent = text;
  return tag;
}

function makeAction(label, action, className = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.action = action;
  if (className) button.classList.add(className);
  return button;
}

function renderSamples(samples) {
  sampleList.replaceChildren();
  sampleCount.textContent = String(samples.length);

  if (samples.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Todavía no hay muestras en este catálogo.';
    sampleList.append(empty);
    return;
  }

  for (const sample of samples) {
    const card = document.createElement('article');
    card.className = 'sample-card';
    card.dataset.id = sample.id;

    const header = document.createElement('div');
    header.className = 'sample-card-top';
    const title = document.createElement('h3');
    title.textContent = sample.title;
    header.append(title, makeTag(sample.status, 'status-tag'));

    const description = document.createElement('p');
    description.textContent = sample.description;

    const tags = document.createElement('div');
    tags.className = 'sample-tags';
    for (const property of sample.properties) {
      tags.append(makeTag(property));
    }

    const meta = document.createElement('div');
    meta.className = 'sample-meta';
    const collectedAt = sample.collectedAt ? new Date(sample.collectedAt) : null;
    const collectedDate =
      collectedAt && !Number.isNaN(collectedAt.getTime())
        ? collectedAt.toLocaleDateString('es-MX')
        : 'Fecha sin registrar';
    meta.textContent = `${sample.sector}  ·  ${collectedDate}`;

    const actions = document.createElement('div');
    actions.className = 'sample-card-actions';
    const editButton = makeAction('Editar', 'edit');
    editButton.setAttribute('aria-label', `Editar ${sample.title}`);
    const deleteButton = makeAction('Eliminar', 'delete', 'delete-button');
    deleteButton.setAttribute('aria-label', `Eliminar ${sample.title}`);
    actions.append(editButton, deleteButton);

    card.append(header, description, tags, meta, actions);
    sampleList.append(card);
  }
}

async function loadSamples() {
  const requestId = ++loadSequence;
  sampleList.setAttribute('aria-busy', 'true');
  showNotice('Cargando catálogo…');
  try {
    const samples =
      activeApi === 'rest'
        ? await requestRest('/samples')
        : (
            await requestGraphQL(
              `query ListSamples { samples { ${SAMPLE_FIELDS} } }`,
            )
          ).samples.map(normalizeGraphQLSample);
    if (requestId !== loadSequence) return;
    renderSamples(samples);
    showNotice(`${samples.length} registros · ${activeApi.toUpperCase()}`);
  } catch (error) {
    if (requestId === loadSequence) showNotice(error.message, true);
  } finally {
    if (requestId === loadSequence) {
      sampleList.setAttribute('aria-busy', 'false');
    }
  }
}

function resetForm() {
  sampleForm.reset();
  editingId = null;
  formHeading.textContent = 'Nueva muestra';
  formIndex.textContent = '01';
  submitLabel.textContent = 'Guardar muestra';
  cancelEditButton.hidden = true;
  sampleForm.elements.status.value = 'Quarantined';
}

function editSample(sample) {
  editingId = sample.id;
  sampleForm.elements.title.value = sample.title;
  sampleForm.elements.description.value = sample.description;
  sampleForm.elements.status.value = sample.status;
  sampleForm.elements.sector.value = sample.sector;
  sampleForm.elements.collectedAt.value = sample.collectedAt
    ? new Date(sample.collectedAt).toISOString().slice(0, 16)
    : '';

  for (const option of sampleForm.elements.properties.options) {
    option.selected = sample.properties.includes(option.value);
  }

  formHeading.textContent = 'Editar muestra';
  formIndex.textContent = '02';
  submitLabel.textContent = 'Guardar cambios';
  cancelEditButton.hidden = false;
  sampleForm.elements.title.focus();
}

function getFormPayload() {
  const formData = new FormData(sampleForm);
  const payload = {
    title: formData.get('title').trim(),
    description: formData.get('description').trim(),
    status: formData.get('status'),
    sector: formData.get('sector'),
    properties: [...sampleForm.elements.properties.selectedOptions].map(
      (option) => option.value,
    ),
  };
  const collectedAt = formData.get('collectedAt');
  if (collectedAt) payload.collectedAt = new Date(collectedAt).toISOString();
  return payload;
}

async function saveSample(payload) {
  if (activeApi === 'rest') {
    return requestRest(editingId ? `/samples/${editingId}` : '/samples', {
      method: editingId ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    });
  }

  const operation = editingId ? 'updateSample' : 'createSample';
  const mutation = editingId
    ? `mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
         updateSample(id: $id, input: $input) { ${SAMPLE_FIELDS} }
       }`
    : `mutation CreateSample($input: CreateSampleInput!) {
         createSample(input: $input) { ${SAMPLE_FIELDS} }
       }`;
  const result = await requestGraphQL(mutation, {
    ...(editingId ? { id: editingId } : {}),
    input: toGraphQLInput(payload),
  });
  return result[operation];
}

async function deleteSample(id) {
  if (activeApi === 'rest') {
    return requestRest(`/samples/${id}`, { method: 'DELETE' });
  }

  const result = await requestGraphQL(
    `mutation RemoveSample($id: ID!) {
       removeSample(id: $id) { ${SAMPLE_FIELDS} }
     }`,
    { id },
  );
  return result.removeSample;
}

sampleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!sampleForm.reportValidity()) return;
  submitButton.disabled = true;
  showNotice('Guardando muestra…');

  try {
    await saveSample(getFormPayload());
    resetForm();
    showNotice('Muestra guardada correctamente.');
    await loadSamples();
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

sampleList.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const card = button.closest('.sample-card');
  const id = card.dataset.id;
  if (button.dataset.action === 'edit') {
    try {
      const sample =
        activeApi === 'rest'
          ? await requestRest(`/samples/${id}`)
          : (
              await requestGraphQL(
                `query GetSample($id: ID!) { sample(id: $id) { ${SAMPLE_FIELDS} } }`,
                { id },
              )
            ).sample;
      editSample(activeApi === 'graphql' ? normalizeGraphQLSample(sample) : sample);
    } catch (error) {
      showNotice(error.message, true);
    }
    return;
  }

  if (!window.confirm('¿Eliminar esta muestra del catálogo?')) return;
  try {
    await deleteSample(id);
    if (editingId === id) resetForm();
    showNotice('Muestra eliminada.');
    await loadSamples();
  } catch (error) {
    showNotice(error.message, true);
  }
});

apiButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeApi = button.dataset.api;
    apiButtons.forEach((option) => {
      const selected = option === button;
      option.classList.toggle('active', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    resetForm();
    loadSamples();
  });
});

document.querySelector('#refresh-button').addEventListener('click', loadSamples);
cancelEditButton.addEventListener('click', resetForm);
resetForm();
loadSamples();
