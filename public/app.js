document.querySelectorAll("[data-upload-form]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = form.querySelector("button");
    const result = form.querySelector(".result");
    button.disabled = true;
    result.textContent = "Uploading…";
    result.classList.remove("error");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      const uploadedNames = data.files.map((file) => file.originalName).join(", ");
      result.textContent = `${data.message} ${uploadedNames}`;
    } catch (error) {
      result.textContent = error.message || "Unable to upload files.";
      result.classList.add("error");
    } finally {
      button.disabled = false;
    }
  });
});
