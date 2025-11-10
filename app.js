// ==================== Data Helper ====================
function getItems() {
  return JSON.parse(localStorage.getItem("lostPriceItems") || "[]");
}
function saveItems(items) {
  localStorage.setItem("lostPriceItems", JSON.stringify(items));
}
function getNotifications() {
  return JSON.parse(localStorage.getItem("lostPriceNotifications") || "[]");
}
function saveNotifications(notifs) {
  localStorage.setItem("lostPriceNotifications", JSON.stringify(notifs));
}

// ==================== Fungsi Format Rupiah ====================
function formatRupiah(num) {
  if (!num || isNaN(num)) return "Rp 0,-";
  return "Rp " + Number(num).toLocaleString("id-ID") + ",-";
}

// ==================== SELL PAGE ====================
function initSellPage() {
  const form = document.getElementById("sell-form");
  const itemsList = document.getElementById("items-list");
  const photoInput = document.getElementById("item-photo");
  const photoPreview = document.getElementById("photo-preview");
  const notifBox = document.getElementById("notifications");

  // Preview foto
  if (photoInput) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files[0];
      if (!file) {
        photoPreview.innerHTML = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        photoPreview.innerHTML = `<img src="${e.target.result}" class="item-photo-small" alt="preview">`;
      };
      reader.readAsDataURL(file);
    });
  }

  // Render daftar barang
  function renderItems() {
    const items = getItems();
    itemsList.innerHTML = "";
    if (items.length === 0) {
      itemsList.innerHTML = `<p class="empty">Belum ada barang yang dijual.</p>`;
      return;
    }

    items.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "item";
      div.innerHTML = `
        ${item.photo ? `<img src="${item.photo}" class="item-photo-small" alt="foto">` : ""}
        <div>
          <strong>${item.name}</strong> (${item.category || "-"})<br>
          <span>${formatRupiah(item.price)}</span><br>
          <em>${item.desc || ""}</em>
        </div>
        <button class="btn small red" data-index="${index}">Hapus</button>
      `;
      itemsList.appendChild(div);
    });

    // Hapus barang
    itemsList.querySelectorAll(".btn.red").forEach((btn) => {
      btn.addEventListener("click", () => {
        const index = btn.getAttribute("data-index");
        const items = getItems();
        items.splice(index, 1);
        saveItems(items);
        renderItems();
      });
    });
  }
  renderItems();

  // Tambah barang
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("item-name").value.trim();
      const category = document.getElementById("item-category").value.trim();
      const price = document.getElementById("item-price").value.trim();
      const desc = document.getElementById("item-desc").value.trim();
      const photoFile = document.getElementById("item-photo").files[0];

      if (!name || !price) {
        alert("Nama dan harga wajib diisi!");
        return;
      }

      const newItem = { name, category, price, desc, photo: "" };

      if (photoFile) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newItem.photo = e.target.result;
          const items = getItems();
          items.push(newItem);
          saveItems(items);
          form.reset();
          photoPreview.innerHTML = "";
          renderItems();
        };
        reader.readAsDataURL(photoFile);
      } else {
        const items = getItems();
        items.push(newItem);
        saveItems(items);
        form.reset();
        renderItems();
      }
    });
  }

  // Render notifikasi pembelian
  function renderNotifications() {
    const notifs = getNotifications();
    notifBox.innerHTML = "";
    if (notifs.length === 0) {
      notifBox.innerHTML = `<p class="empty">Belum ada notifikasi pembelian.</p>`;
      return;
    }

    notifs.forEach((n, index) => {
      const div = document.createElement("div");
      div.className = "notif";
      div.innerHTML = `
        📜 <strong>${n.nama}</strong> membeli <em>${n.barang}</em><br>
        Alamat: ${n.alamat}<br>
        Pembayaran: ${n.metode}<br>
        <button class="btn small green" data-index="${index}">Selesai</button>
      `;
      notifBox.appendChild(div);
    });

    // Event listener tombol "Selesai"
    notifBox.querySelectorAll(".btn.green").forEach((btn) => {
      btn.addEventListener("click", () => {
        const index = btn.getAttribute("data-index");
        const notifs = getNotifications();
        notifs.splice(index, 1);
        saveNotifications(notifs);
        renderNotifications();
      });
    });
  }
  renderNotifications();
}

// ==================== BUY PAGE ====================
function initBuyPage() {
  const itemsList = document.getElementById("buy-items");
  const searchInput = document.getElementById("search-input");
  const resetBtn = document.getElementById("search-clear");

  function renderItems(search = "") {
    const items = getItems();
    itemsList.innerHTML = "";

    if (items.length === 0) {
      itemsList.innerHTML = `<p class="empty">Belum ada barang tersedia.</p>`;
      return;
    }

    const filtered = items.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.desc.toLowerCase().includes(search.toLowerCase())
    );

    if (filtered.length === 0) {
      itemsList.innerHTML = `<p class="empty">Tidak ada barang yang cocok.</p>`;
      return;
    }

    filtered.forEach((item) => {
      const div = document.createElement("div");
      div.className = "item";
      div.innerHTML = `
        ${item.photo ? `<img src="${item.photo}" class="item-photo-small" alt="foto">` : ""}
        <div>
          <strong>${item.name}</strong> (${item.category || "-"})<br>
          <span>${formatRupiah(item.price)}</span><br>
          <em>${item.desc || ""}</em>
        </div>
        <a href="checkout.html?item=${encodeURIComponent(item.name)}" class="btn small gold">Beli</a>
      `;
      itemsList.appendChild(div);
    });
  }

  renderItems();

  searchInput?.addEventListener("input", (e) => renderItems(e.target.value));
  resetBtn?.addEventListener("click", () => {
    searchInput.value = "";
    renderItems();
  });
}

// ==================== CHECKOUT PAGE ====================
function initCheckoutPage() {
  const params = new URLSearchParams(window.location.search);
  const itemName = params.get("item");
  const form = document.getElementById("checkout-form");
  const itemLabel = document.getElementById("item-name-label");

  if (itemLabel && itemName) itemLabel.textContent = itemName;

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("nama").value.trim();
      const alamat = document.getElementById("alamat").value.trim();
      const metode = document.getElementById("metode").value;

      if (!nama || !alamat) {
        alert("Nama dan alamat wajib diisi!");
        return;
      }

      const notifs = getNotifications();
      notifs.push({ nama, alamat, metode, barang: itemName });
      saveNotifications(notifs);

      alert("✅ Pesanan berhasil dikirim! Penjual akan menerima notifikasi.");
      window.location.href = "buy.html";
    });
  }
}

// ==================== INIT ====================
document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector("#sell-form")) initSellPage();
  if (document.querySelector("#buy-items")) initBuyPage();
  if (document.querySelector("#checkout-form")) initCheckoutPage();
});
