// admin.js — Hilfswerkzeug zum Vorbereiten von Bildern und einer aktualisierten products.json
(async function(){
  const fileInput = document.getElementById('imageFiles')
  const loadBtn = document.getElementById('loadProducts')
  const mappingDiv = document.getElementById('mapping')
  const genBtn = document.getElementById('generateZip')
  const status = document.getElementById('status')

  let selectedFiles = []
  let products = []
  let assignments = {} // productId -> File

  fileInput.addEventListener('change', e=>{
    selectedFiles = Array.from(e.target.files)
    status.textContent = `${selectedFiles.length} Bild(er) ausgewählt`
  })

  loadBtn.addEventListener('click', async ()=>{
    status.textContent = 'Lade products.json ...'
    try{
      const res = await fetch('products.json')
      products = await res.json()
      renderMapping()
      status.textContent = 'Produkte geladen. Weisen Sie jedem Produkt ein Bild zu.'
    }catch(err){
      console.error(err)
      status.textContent = 'Fehler beim Laden von products.json'
    }
  })

  function renderMapping(){
    mappingDiv.innerHTML = ''
    const table = document.createElement('table')
    const thead = document.createElement('thead')
    thead.innerHTML = '<tr><th>Produkt ID</th><th>Name</th><th>Aktuelles Bild</th><th>Bild auswählen</th></tr>'
    table.appendChild(thead)
    const tbody = document.createElement('tbody')

    products.forEach(p=>{
      const tr = document.createElement('tr')
      const imgName = p.image ? p.image.split('/').pop() : ''
      tr.innerHTML = `
        <td><code>${p.id}</code></td>
        <td>${p.name}</td>
        <td>${imgName || '<span class="small">kein Bild</span>'}</td>
        <td></td>
      `
      const td = tr.querySelector('td:last-child')
      // select element with files
      const select = document.createElement('select')
      const noneOpt = document.createElement('option')
      noneOpt.value = ''
      noneOpt.textContent = '-- kein Bild --'
      select.appendChild(noneOpt)
      selectedFiles.forEach(f=>{
        const o = document.createElement('option')
        o.value = f.name
        o.textContent = f.name
        select.appendChild(o)
      })
      select.addEventListener('change', ()=>{
        const chosen = select.value
        assignments[p.id] = selectedFiles.find(x=>x.name===chosen) || null
        genBtn.disabled = false
      })
      td.appendChild(select)
      tbody.appendChild(tr)
    })
    table.appendChild(tbody)
    mappingDiv.appendChild(table)
  }

  genBtn.addEventListener('click', async ()=>{
    if(!products.length){ alert('Bitte zuerst Produkte laden'); return }
    // build new products with updated image paths (assets/<filename>)
    const JSZipLib = window.JSZip
    const zip = new JSZipLib()
    const assetsFolder = zip.folder('assets')

    // Add selected files to assets
    for(const [pid, file] of Object.entries(assignments)){
      if(!file) continue
      // find file in selectedFiles
      const f = selectedFiles.find(x=>x.name===file.name)
      if(!f) continue
      const arrayBuffer = await f.arrayBuffer()
      assetsFolder.file(f.name, arrayBuffer)
    }

    // Create updated products.json
    const newProducts = products.map(p=>{
      const assigned = assignments[p.id]
      if(assigned){
        // set path assets/<filename>
        return {...p, image: 'assets/' + assigned.name}
      }
      return p
    })

    zip.file('products.json', JSON.stringify(newProducts, null, 2))
    status.textContent = 'Erstelle ZIP ...'
    try{
      const blob = await zip.generateAsync({type:'blob'})
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'gymshop-images-and-products.zip'
      document.body.appendChild(a)
      a.click()
      a.remove()
      status.textContent = 'ZIP erstellt und Download gestartet. Entpacke und pushe die Dateien (assets/ + products.json) ins Repo.'
    }catch(err){
      console.error(err)
      status.textContent = 'Fehler beim Erstellen der ZIP'
    }
  })

})();
