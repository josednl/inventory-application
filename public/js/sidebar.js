document.addEventListener('DOMContentLoaded', () => {
	const toggleBtn = document.getElementById('toggleSidebarBtn');
	const sidebar = document.getElementById('sidebar');
	const openListModalBtn = document.getElementById('createListBtn');
	const listModalOverlay = document.getElementById('listModalOverlay');
	const listForm = document.getElementById('listForm');
	const listIdInput = document.getElementById('listId');
	const listNameInput = document.getElementById('listName');
	const listDescriptionInput = document.getElementById('listDescription');
	const confirmModal = document.getElementById('confirmModal');
	const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
	const cancelConfirmBtn = document.getElementById('cancelConfirmBtn');
	const toggleSidebar = () => {
		sidebar.classList.toggle('-translate-x-full');
	};
	let listToDeleteId = null;
	if (toggleBtn && sidebar) {
		toggleBtn.addEventListener('click', toggleSidebar);
	}

	const showAlert = (message, type = 'success') => {
        const alertBox = document.getElementById('alert');
        const alertMessage = document.getElementById('alertMessage');
        if (alertBox && alertMessage) {
            alertMessage.textContent = message;
            alertBox.classList.remove('hidden', 'border-teak', 'border-red-500');
            alertBox.classList.add(type === 'success' ? 'border-teak' : 'border-red-500');
            setTimeout(() => alertBox.classList.add('hidden'), 3000);
        }
    };

	const openListModal = (isEdit = false, list = {}) => {
		document.getElementById('modalTitle').textContent = isEdit
			? 'Edit List'
			: 'New List';
		listForm.reset();
		listIdInput.value = list.id || '';
		listNameInput.value = list.name || '';
		listDescriptionInput.value = list.description || '';
		listModalOverlay.classList.remove('hidden');
		listModalOverlay.classList.add('flex');
	};

	const closeListModal = () => {
		listModalOverlay.classList.add('hidden');
		listModalOverlay.classList.remove('flex');
	};

	const openConfirmModal = (listId) => {
		listToDeleteId = listId;
		confirmModal.classList.remove('hidden');
		confirmModal.classList.add('flex');
	};

	const closeConfirmModal = () => {
		confirmModal.classList.add('hidden');
		confirmModal.classList.remove('flex');
	};

	const refreshUserListsSelect = (lists) => {
		const select = document.getElementById('userListsSelect');
		if (!select) return;

		select.innerHTML = '';
		lists.forEach((list) => {
			const option = document.createElement('option');
			option.value = list.id;
			option.textContent = list.name;
			select.appendChild(option);
		});
	};

	const addListToSidebar = (list) => {
		const container = document.createElement('div');
		container.className =
			'list-item flex justify-between items-center group px-2 py-2 rounded hover:bg-gray-100 transition';
		container.innerHTML = `
            <a href="/lists/${
				list.id
			}" class="text-gunmetal font-medium truncate max-w-[140px] group-hover:text-teak">
                ${list.name}
            </a>
            <div class="flex gap-2 items-center text-sm opacity-0 group-hover:opacity-100 transition">
                <button type="button" class="edit-list-btn text-blue-500 hover:underline"
                    data-id="${list.id}" data-name="${
			list.name
		}" data-description="${list.description || ''}">
                    Edit
                </button>
                <button type="button" data-id="${
					list.id
				}" class="delete-list-btn text-red-500 hover:underline">
                    Delete
                </button>
            </div>
        `;
		document.getElementById('sidebarNav').appendChild(container);
	};

	const updateListInSidebar = (list) => {
		const btn = document.querySelector(
			`.edit-list-btn[data-id="${list.id}"]`
		);
		if (!btn) return;
		const container = btn.closest('.list-item');
		if (container) {
			container.querySelector('a').textContent = list.name;
			btn.dataset.name = list.name;
			btn.dataset.description = list.description || '';
		}
	};

	const deleteListFromSidebar = (listId) => {
		const btn = document.querySelector(
			`.delete-list-btn[data-id="${listId}"]`
		);
		btn?.closest('.list-item')?.remove();
	};

	 listForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = listIdInput.value;
        const name = listNameInput.value;
        const description = listDescriptionInput.value;

        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/lists/${id}` : '/api/lists';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description }),
        });

        if (res.ok) {
            closeListModal();
            await updateSidebarAndSelect();
            showAlert(id ? 'List updated!' : 'List created!');
        } else {
            showAlert('Error saving list', 'error');
        }
    });

	const updateSidebarAndSelect = async () => {
        try {
            
            const response = await fetch('/api/lists', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });
            
            if (!response.ok) throw new Error('Failed to fetch lists');

            const lists = await response.json();
            
            const sidebarNav = document.getElementById('sidebarNav');
            sidebarNav.innerHTML = '';

            if (lists.length > 0) {
                lists.forEach(list => {
                    const container = document.createElement('div');
                    container.className = 'list-item flex justify-between items-center group px-2 py-2 rounded hover:bg-gray-100 transition';
                    container.innerHTML = `
                        <a href="/lists/${list.id}" class="text-gunmetal font-medium truncate max-w-[140px] group-hover:text-teak">
                            ${list.name}
                        </a>
                        <div class="flex gap-2 items-center text-sm opacity-0 group-hover:opacity-100 transition">
                            <button type="button" class="edit-list-btn text-blue-500 hover:underline"
                                data-id="${list.id}" data-name="${list.name}" data-description="${list.description || ''}">
                                Edit
                            </button>
                            <button type="button" data-id="${list.id}" class="delete-list-btn text-red-500 hover:underline">
                                Delete
                            </button>
                        </div>
                    `;
                    sidebarNav.appendChild(container);
                });
            } else {
                sidebarNav.innerHTML = '<p class="text-sm text-gray-500 italic px-2">No lists yet.</p>';
            }

            const select = document.getElementById('userListsSelect');
            if (select) {
                select.innerHTML = '';
                lists.forEach(list => {
                    const option = document.createElement('option');
                    option.value = list.id;
                    option.textContent = list.name;
                    select.appendChild(option);
                });
            }

        } catch (error) {
            console.error('Error updating UI:', error);
            showAlert('Error updating lists. Please reload.', 'error');
        }
    };

	confirmDeleteBtn.addEventListener('click', async () => {
        if (!listToDeleteId) return;
        const res = await fetch(`/api/lists/${listToDeleteId}`, { method: 'DELETE' });
        if (res.ok) {
            closeConfirmModal();
            await updateSidebarAndSelect();
            showAlert('List deleted!');
        } else {
            showAlert('Error deleting list', 'error');
        }
    });

	sidebar.addEventListener('click', (e) => {
		if (e.target.classList.contains('edit-list-btn')) {
			const { id, name, description } = e.target.dataset;
			openListModal(true, { id, name, description });
		} else if (e.target.classList.contains('delete-list-btn')) {
			openConfirmModal(e.target.dataset.id);
		}
	});

	openListModalBtn.addEventListener('click', () => openListModal());
	document
		.getElementById('cancelModalBtn')
		.addEventListener('click', closeListModal);
	cancelConfirmBtn.addEventListener('click', closeConfirmModal);
});
