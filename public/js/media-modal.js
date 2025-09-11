document.addEventListener('DOMContentLoaded', () => {
	const mediaCards = document.querySelectorAll('.media-card');
	console.log(mediaCards);
	const modal = document.getElementById('media-modal');
	const modalContent = document.getElementById('modal-content');
	const closeModalBtn = document.getElementById('close-modal-btn');

	mediaCards.forEach((card) => {
		card.addEventListener('click', async (e) => {
			const imdbID = card.dataset.imdbId;
			if (!imdbID) return;
			const target = e.target;
			const clickedImage = target.closest('img');
			const clickedTitle = target.closest('h3');

			if (!clickedImage && !clickedTitle) return;

			modal.classList.remove('hidden');
			modalContent.innerHTML = `
            <div class="flex justify-center items-center h-48">
                <p class="text-slate-500">Loading...</p>
            </div>
            `;

			try {
				const response = await fetch(`/api/media/${imdbID}`);
				const data = await response.json();

				if (response.ok) {
					const { userData, userLists, ...omdbData } = data;

					const userDataFormHtml = `
                        <hr class="my-4">
                        <div class="mt-4 p-4 border rounded-lg bg-gray-50 space-y-2">
                            <h3 class="text-lg font-semibold text-gunmetal mb-2">Your Data</h3>
                            <form id="user-media-data-form" class="space-y-3">
                                <input type="hidden" name="imdbID" value="${imdbID}">
                                
                                <div>
                                    <label for="score" class="block text-sm font-medium text-slate-gray">Score</label>
                                    <input type="number" id="score" name="score" min="0" max="10" step="0.1" value="${
										userData ? userData.score || '' : ''
									}"
                                        class="mt-1 w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teak">
                                </div>

                                <div>
                                    <label for="status" class="block text-sm font-medium text-slate-gray">Status</label>
                                    <select id="status" name="status" class="mt-1 w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teak">
                                        <option value="">Select status</option>
                                        <option value="Watching" ${
											userData &&
											userData.status === 'Watching'
												? 'selected'
												: ''
										}>Watching</option>
                                        <option value="Completed" ${
											userData &&
											userData.status === 'Completed'
												? 'selected'
												: ''
										}>Completed</option>
                                        <option value="On Hold" ${
											userData &&
											userData.status === 'On Hold'
												? 'selected'
												: ''
										}>On Hold</option>
                                        <option value="Dropped" ${
											userData &&
											userData.status === 'Dropped'
												? 'selected'
												: ''
										}>Dropped</option>
                                        <option value="Plan to Watch" ${
											userData &&
											userData.status === 'Plan to Watch'
												? 'selected'
												: ''
										}>Plan to Watch</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label for="notes" class="block text-sm font-medium text-slate-gray">Notes</label>
                                    <textarea id="notes" name="notes" rows="3"
                                        class="mt-1 w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teak">${
											userData ? userData.notes || '' : ''
										}</textarea>
                                </div>

                                <div class="flex justify-end pt-2">
                                    <button type="submit" class="px-4 py-2 rounded bg-teak text-white font-semibold hover:bg-gunmetal transition">Save</button>
                                </div>
                            </form>
                        </div>
                    `;

					const listsHtml =
						userLists.length > 0
							? `
                        <p class="text-sm mt-2"><strong>This item is in:</strong> ${userLists.join(
							', '
						)}</p>
                    `
							: '';

					const modalHtml = `
                        <div class="flex flex-col md:flex-row gap-6">
                            <div class="md:w-1/3">
                                <img src="${
									omdbData.Poster !== 'N/A'
										? omdbData.Poster
										: '/images/placeholder.png'
								}" 
                                    alt="${omdbData.Title} poster"
                                    class="rounded-lg shadow-md w-full object-cover max-h-80">
                            </div>
                            <div class="md:w-2/3 space-y-3">
                                <h2 class="text-2xl font-bold text-gunmetal">
                                    ${
										omdbData.Title
									} <span class="text-slate-500">(${
						omdbData.Year
					})</span>
                                </h2>
                                <p class="text-sm text-slate-500">
                                    <strong>Rated:</strong> ${
										omdbData.Rated
									} &nbsp;•&nbsp;
                                    <strong>Runtime:</strong> ${
										omdbData.Runtime
									} &nbsp;•&nbsp;
                                    <strong>Genre:</strong> ${omdbData.Genre}
                                </p>
                                <p class="text-slate-700 text-sm">${
									omdbData.Plot
								}</p>
                                <p class="text-sm"><strong>Director:</strong> ${
									omdbData.Director
								}</p>
                                <p class="text-sm"><strong>Actors:</strong> ${
									omdbData.Actors
								}</p>
                                <p class="text-sm"><strong>IMDb Rating:</strong> ⭐ ${
									omdbData.imdbRating
								}</p>
                                ${listsHtml}
                                ${userDataFormHtml}
                            </div>
                        </div>
                    `;
					modalContent.innerHTML = modalHtml;

					const userMediaDataForm = document.getElementById(
						'user-media-data-form'
					);
					if (userMediaDataForm) {
						userMediaDataForm.addEventListener(
							'submit',
							async (formEvent) => {
								formEvent.preventDefault();

								const formData = new FormData(
									userMediaDataForm
								);
								const dataToSave = {
									imdbID: formData.get('imdbID'),
									score: formData.get('score'),
									status: formData.get('status'),
									notes: formData.get('notes'),
								};

								try {
									const saveResponse = await fetch(
										'/api/media/user-data',
										{
											method: 'POST',
											headers: {
												'Content-Type':
													'application/json',
											},
											body: JSON.stringify(dataToSave),
										}
									);

									const saveResult =
										await saveResponse.json();
									if (saveResponse.ok) {
										alert('Your data has been saved!');
									} else {
										alert(
											saveResult.error ||
												'Error saving your data.'
										);
									}
								} catch (error) {
									console.error(
										'Error saving user data:',
										error
									);
									alert('Error saving your data.');
								}
							}
						);
					}
				} else {
					modalContent.innerHTML = `<p class="text-red-500">${data.error}</p>`;
				}
			} catch (err) {
				console.error('Error fetching media details:', err);
				modalContent.innerHTML = `<p class="text-red-500">Error loading information.</p>`;
			}
		});
	});

	closeModalBtn.addEventListener('click', () => {
		modal.classList.add('hidden');
	});

	modal.addEventListener('click', (e) => {
		if (e.target === modal) {
			modal.classList.add('hidden');
		}
	});
});
