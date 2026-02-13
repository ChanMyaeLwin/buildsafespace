import { useState } from 'react';
import { ResourcesLibrary } from '../services/ResourcesLibrary';
import { useNavigate } from 'react-router-dom';

export default function Resources() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('strategies');
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ResourcesLibrary.getCategories();
  const [selectedCategory, setSelectedCategory] = useState(null);

  const strategies = selectedCategory 
    ? ResourcesLibrary.getCopingStrategies(selectedCategory)
    : ResourcesLibrary.getCopingStrategies();

  const articles = ResourcesLibrary.getArticles();
  const crisisResources = ResourcesLibrary.getCrisisResources();
  const dailyAffirmation = ResourcesLibrary.getDailyAffirmation();

  // Search
  const searchResults = searchQuery.length > 2 
    ? ResourcesLibrary.searchResources(searchQuery)
    : null;

  if (selectedStrategy) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <button onClick={() => setSelectedStrategy(null)} className="mb-4 text-blue-600 flex items-center gap-2">
          ← Back
        </button>
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="text-5xl text-center mb-4">{selectedStrategy.icon}</div>
          <h2 className="text-2xl font-bold text-center mb-2">{selectedStrategy.title}</h2>
          <p className="text-gray-600 text-center mb-6">{selectedStrategy.description}</p>
          
          <div className="space-y-3">
            {selectedStrategy.steps.map((step, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {idx + 1}
                </div>
                <p className="text-gray-700 pt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (selectedArticle) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <button onClick={() => setSelectedArticle(null)} className="mb-4 text-blue-600 flex items-center gap-2">
          ← Back
        </button>
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="text-5xl text-center mb-4">{selectedArticle.icon}</div>
          <h2 className="text-2xl font-bold mb-2">{selectedArticle.title}</h2>
          <div className="text-xs text-gray-500 mb-4">{selectedArticle.category}</div>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{selectedArticle.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 text-xl">←</button>
        <h2 className="text-2xl font-bold">Resources</h2>
      </div>

      {/* Daily Affirmation */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-6 rounded-xl text-white shadow-lg text-center">
        <div className="text-3xl mb-3">💫</div>
        <p className="text-lg font-medium italic">"{dailyAffirmation}"</p>
        <p className="text-xs text-pink-100 mt-2">Today's Affirmation</p>
      </div>

      {/* Search */}
      <div className="relative">
        <input 
          type="text"
          placeholder="Search resources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full border rounded-lg px-4 py-3 pl-10 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <div className="absolute left-3 top-3.5 text-gray-400">🔍</div>
      </div>

      {/* Search Results */}
      {searchResults && (
        <div className="bg-white p-4 rounded-xl shadow border">
          <h3 className="font-bold mb-3">Search Results</h3>
          {searchResults.strategies.length === 0 && searchResults.articles.length === 0 ? (
            <p className="text-gray-500 text-sm">No results found</p>
          ) : (
            <div className="space-y-2">
              {searchResults.strategies.map(strategy => (
                <div 
                  key={strategy.id}
                  onClick={() => setSelectedStrategy(strategy)}
                  className="p-3 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{strategy.icon}</div>
                    <div>
                      <div className="font-medium text-sm">{strategy.title}</div>
                      <div className="text-xs text-gray-600">{strategy.category}</div>
                    </div>
                  </div>
                </div>
              ))}
              {searchResults.articles.map(article => (
                <div 
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="p-3 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{article.icon}</div>
                    <div>
                      <div className="font-medium text-sm">{article.title}</div>
                      <div className="text-xs text-gray-600">{article.category}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button 
          onClick={() => setActiveTab('strategies')}
          className={`px-4 py-2 font-medium transition ${activeTab === 'strategies' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          Coping Strategies
        </button>
        <button 
          onClick={() => setActiveTab('articles')}
          className={`px-4 py-2 font-medium transition ${activeTab === 'articles' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          Articles
        </button>
        <button 
          onClick={() => setActiveTab('crisis')}
          className={`px-4 py-2 font-medium transition ${activeTab === 'crisis' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'}`}
        >
          Crisis Help
        </button>
      </div>

      {/* Coping Strategies Tab */}
      {activeTab === 'strategies' && (
        <div className="space-y-4">
          {/* Category Filter */}
          <div className="flex gap-2 flex-wrap">
            <button 
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1 rounded-full text-sm ${!selectedCategory ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              All
            </button>
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-sm ${selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Strategies Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strategies.map(strategy => (
              <div 
                key={strategy.id}
                onClick={() => setSelectedStrategy(strategy)}
                className="bg-white p-5 rounded-xl shadow border cursor-pointer hover:shadow-lg transition"
              >
                <div className="text-4xl mb-3">{strategy.icon}</div>
                <h3 className="font-bold text-gray-800 mb-1">{strategy.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{strategy.description}</p>
                <div className="text-xs text-blue-600 font-medium">View Steps →</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Articles Tab */}
      {activeTab === 'articles' && (
        <div className="space-y-3">
          {articles.map(article => (
            <div 
              key={article.id}
              onClick={() => setSelectedArticle(article)}
              className="bg-white p-5 rounded-xl shadow border cursor-pointer hover:shadow-lg transition"
            >
              <div className="flex items-start gap-4">
                <div className="text-3xl">{article.icon}</div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">{article.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{article.summary}</p>
                  <div className="text-xs text-purple-600 font-medium">Read More →</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Crisis Tab */}
      {activeTab === 'crisis' && (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
            <p className="text-sm text-red-800 font-medium">
              If you're in immediate danger or having thoughts of self-harm, please reach out for help immediately.
            </p>
          </div>
          
          {crisisResources.map(resource => (
            <div key={resource.id} className="bg-white p-5 rounded-xl shadow border">
              <div className="flex items-start gap-4">
                <div className="text-3xl">{resource.icon}</div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">{resource.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                  {resource.phone && (
                    <a 
                      href={`tel:${resource.phone}`}
                      className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700 transition"
                    >
                      Call {resource.phone}
                    </a>
                  )}
                  {resource.url && (
                    <a 
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition"
                    >
                      Visit Website
                    </a>
                  )}
                  <div className="text-xs text-gray-500 mt-2">Available: {resource.available}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
