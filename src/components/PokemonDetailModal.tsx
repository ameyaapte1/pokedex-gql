import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Modal } from 'antd';
import { useGetPokemonDetails } from '../hooks/useGetPokemons';
import { PokemonStat } from '../types/pokemon';
import { useStyles } from './PokemonDetailModal.styles';

export const PokemonDetailModal = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { classes } = useStyles();

  const pokemonId = id ? parseInt(id, 10) : undefined;

  const { data: pokemon, loading, error } = useGetPokemonDetails(pokemonId);

  const handleClose = () => {
    navigate('/list');
  };
  return (
    <Modal
      open={!!id}
      onCancel={handleClose}
      footer={null}
      width={700}
      centered
      className={classes.modal}
    >
      {loading && (
        <div className={classes.loadingContainer}>
          <div className={classes.loadingSpinner} />
          <p className={classes.loadingText}>Loading Pokémon details...</p>
        </div>
      )}
      {error && (
        <div className={classes.errorContainer}>
          <p className={classes.errorText}>Error loading Pokémon: {error.message}</p>
        </div>
      )}
      {pokemon && !loading && (
        <div className={classes.content}>
          <div className={classes.header}>
            <h2 className={classes.name}>{pokemon.name}</h2>
            <span className={classes.number}>#{String(pokemon.id).padStart(3, '0')}</span>
          </div>
          <div className={classes.mainContent}>
            <div className={classes.imageContainer}>
              {pokemon.sprite && (
                <img src={pokemon.sprite} alt={pokemon.name} className={classes.image} />
              )}
            </div>
            <div className={classes.detailsContainer}>
              <div className={classes.section}>
                <h3 className={classes.sectionTitle}>Types</h3>
                <div className={classes.types}>
                  {pokemon.types.map((type: string) => (
                    <span key={type} className={classes.typeTag}>
                      {type}
                    </span>
                  ))}
                </div>
              </div>
              <div className={classes.section}>
                <h3 className={classes.sectionTitle}>Physical Attributes</h3>
                <div className={classes.attributes}>
                  <div className={classes.attribute}>
                    <span className={classes.attributeLabel}>Height:</span>
                    <span className={classes.attributeValue}>
                      {pokemon.height ? `${(pokemon.height / 10).toFixed(1)} m` : 'N/A'}
                    </span>
                  </div>
                  <div className={classes.attribute}>
                    <span className={classes.attributeLabel}>Weight:</span>
                    <span className={classes.attributeValue}>
                      {pokemon.weight ? `${(pokemon.weight / 10).toFixed(1)} kg` : 'N/A'}
                    </span>
                  </div>
                  <div className={classes.attribute}>
                    <span className={classes.attributeLabel}>Capture Rate:</span>
                    <span className={classes.attributeValue}>{pokemon.captureRate ?? 'N/A'}</span>
                  </div>
                </div>
              </div>
              {pokemon.stats && pokemon.stats.length > 0 && (
                <div className={classes.section}>
                  <h3 className={classes.sectionTitle}>Base Stats</h3>
                  <div className={classes.stats}>
                    {pokemon.stats.map((stat: PokemonStat) => (
                      <div key={stat.stat.name} className={classes.stat}>
                        <span className={classes.statName}>
                          {stat.stat.name.replace('-', ' ')}:
                        </span>
                        <div className={classes.statBarContainer}>
                          <div
                            className={classes.statBar}
                            style={{ width: `${Math.min((stat.base_stat / 255) * 100, 100)}%` }}
                          />
                        </div>
                        <span className={classes.statValue}>{stat.base_stat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
