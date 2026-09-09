fetch("./data.json")
  .then(response => {
    if (!response.ok) {
      throw new Error("Could not load data.json");
    }
    return response.json();
  })
  .then(data => {
    const list = document.getElementById("articles");

    list.innerHTML = data.articles.map(article =>
      `<li><b>${article.title}</b>: ${article.summary}</li>`
    ).join("");
  })
  .catch(error => {
    console.error("Error loading JSON:", error);
  });