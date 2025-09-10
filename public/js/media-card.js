document.addEventListener('DOMContentLoaded', () => {
	const addToListModal = document.getElementById('addToListModal');
	const addToListForm = document.getElementById('addToListForm');
	const cancelAddToListBtn = document.getElementById('cancelAddToList');
	const mediaImdbIDInput = document.getElementById('mediaImdbID');
	const mediaTitleInput = document.getElementById('mediaTitle');
	const mediaPosterInput = document.getElementById('mediaPoster');
	const mediaYearInput = document.getElementById('mediaYear');
	const mediaPlotInput = document.getElementById('mediaPlot');

	const showAlert = (message, duration = 3000) => {
		const alertBox = document.getElementById('alert');
		const alertMessage = document.getElementById('alertMessage');
		if (alertBox && alertMessage) {
			alertMessage.textContent = message;
			alertBox.classList.remove('hidden');
			setTimeout(() => {
				alertBox.classList.add('hidden');
			}, duration);
		}
	};

	document.body.addEventListener('click', (e) => {
		if (e.target.classList.contains('add-to-list-btn')) {
			const btn = e.target;
			mediaImdbIDInput.value = btn.dataset.imdbId;
			mediaTitleInput.value = btn.dataset.title;
			mediaPosterInput.value = btn.dataset.poster;
			mediaYearInput.value = btn.dataset.year;
			mediaPlotInput.value = btn.dataset.plot;

			addToListModal.classList.remove('hidden');
			addToListModal.classList.add('flex');
		}
	});

	cancelAddToListBtn.addEventListener('click', () => {
		addToListModal.classList.add('hidden');
		addToListModal.classList.remove('flex');
	});

	if (addToListForm) {
		addToListForm.addEventListener('submit', async (e) => {
			e.preventDefault();

			const formData = new FormData(addToListForm);
			const data = {
				imdbID: formData.get('imdbID'),
				title: formData.get('title'),
				poster: formData.get('poster'),
				year: formData.get('year'),
				plot: formData.get('plot'),
			};
			const listId = formData.get('listId');

			try {
				const response = await fetch(`/api/lists/${listId}/add`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(data),
				});

				const result = await response.json();

				if (!response.ok) {
					showAlert('Error: ' + (result.error || 'Unknown error'));
					return;
				}

				if (result.success) {
					showAlert('Item added successfully!');
					addToListModal.classList.add('hidden');
					addToListModal.classList.remove('flex');
				} else if (result.message) {
					showAlert(result.message);
				} else {
					showAlert('Action completed.');
				}
			} catch (error) {
				console.error('Error sending request:', error);
				showAlert('Something went wrong.');
			}
		});
	}
});
