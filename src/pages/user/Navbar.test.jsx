import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from './Navbar';
import axios from 'axios';

// Mocking navigator.geolocation
const mockGeolocation = {
  getCurrentPosition: vi.fn(),
  watchPosition: vi.fn()
};
vi.stubGlobal('navigator', {
    ...navigator,
    geolocation: mockGeolocation,
});

// Mocking axios
vi.mock('axios');

describe('Navbar', () => {
    beforeEach(() => {
        axios.get.mockResolvedValue({
            data: {
                success: true,
                data: {
                    docs: [
                        { name: 'Technology', icon: '💻' },
                        { name: 'Sports', icon: '⚽' }
                    ]
                }
            }
        });
    });

    it('clears search query when clicking outside', async () => {
        render(
            <BrowserRouter>
                <Navbar />
            </BrowserRouter>
        );

        // Wait for categories to load
        await waitFor(() => {
            expect(screen.getByText('Technology')).toBeInTheDocument();
        });


        // Open search input
        const searchButton = screen.getByLabelText(/open search/i);
        fireEvent.click(searchButton);

        // Type in search input
        const searchInput = screen.getByPlaceholderText(/search news/i);
        fireEvent.change(searchInput, { target: { value: 'test query' } });
        expect(searchInput.value).toBe('test query');

        // Click outside (on the body)
        fireEvent.mouseDown(document.body);

        // Re-open search input
        fireEvent.click(screen.getByLabelText(/open search/i));
        const searchInputAfterClickOutside = screen.getByPlaceholderText(/search news/i);

        // Assert that the input is empty
        expect(searchInputAfterClickOutside.value).toBe('');
    });

    it('closes search input after submitting a search', async () => {
        render(
            <BrowserRouter>
                <Navbar />
            </BrowserRouter>
        );

        // Wait for categories to load
        await waitFor(() => {
            expect(screen.getByText('Technology')).toBeInTheDocument();
        });

        // Open search input
        const searchButton = screen.getByLabelText(/open search/i);
        fireEvent.click(searchButton);

        // Type in search input
        const searchInput = screen.getByPlaceholderText(/search news/i);
        fireEvent.change(searchInput, { target: { value: 'test query' } });

        // Submit the search
        const submitButton = screen.getByLabelText(/submit search/i);
        fireEvent.click(submitButton);

        // Assert that the search input is no longer in the document
        expect(screen.queryByPlaceholderText(/search news/i)).not.toBeInTheDocument();
    });
});
