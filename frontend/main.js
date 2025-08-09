document.getElementById("searchBtn").addEventListener("click", async () => {
  const keyword = document.getElementById("keyword").value.trim();
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "Carregando...";

  if (!keyword) {
    resultsDiv.innerHTML = "Por favor, digite uma palavra-chave.";
    return;
  }

  try {
    const response = await fetch(`http://localhost:3000/api/scrape?keyword=${keyword}`);
    const data = await response.json();

    if (data.error) {
      resultsDiv.innerHTML = `Erro: ${data.error}`;
      return;
    }

    resultsDiv.innerHTML = "";
    data.products.forEach((product) => {
      const div = document.createElement("div");
      div.className = "product";
      div.innerHTML = `
        <h3>${product.title}</h3>
        <p>⭐ ${product.rating} | 📝 ${product.reviews} reviews</p>
        <img src="${product.image}" alt="Product Image"/>
      `;
      resultsDiv.appendChild(div);
    });
  } catch (err) {
    resultsDiv.innerHTML = "Erro ao buscar dados.";
  }
});
