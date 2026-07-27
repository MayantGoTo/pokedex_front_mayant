import {
  Component,
  OnInit
} from '@angular/core';

import { Entrenador } from './models/entrenador';

import {
  Pokemon,
  PokemonRequest
} from './models/pokemon';

import {
  EntrenadorService
} from './services/entrenador.service';

import {
  PokemonService
} from './services/pokemon.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

  pokemones: Pokemon[] = [];
  entrenadores: Entrenador[] = [];

  filtroTipo = '';

  cargando = false;
  guardando = false;
  actualizandoNivel = false;
  eliminandoPokemon = false;

  mostrarFormulario = false;
  mostrarModalNivel = false;
  mostrarModalEliminar = false;

  mensaje = '';
  error = '';

  pokemonSeleccionado: Pokemon | null = null;
  nuevoNivel = 1;

  nuevoPokemon: PokemonRequest = {
    nombre: '',
    tipo: '',
    nivel: 1,
    fechaCaptura: '',
    entrenadorId: 0
  };

  constructor(
    private pokemonService: PokemonService,
    private entrenadorService: EntrenadorService
  ) {
  }

  ngOnInit(): void {
    this.cargarEntrenadores();
    this.cargarPokemones();
  }

  cargarPokemones(): void {
    this.cargando = true;
    this.error = '';

    this.pokemonService.listar().subscribe({
      next: (respuesta: Pokemon[]) => {
        this.pokemones = respuesta;
        this.cargando = false;
      },
      error: (error) => {
        console.error(
          'Error al cargar Pokémon:',
          error
        );

        this.error =
          'No fue posible cargar los Pokémon. Verifica que el backend esté ejecutándose.';

        this.cargando = false;
      }
    });
  }

  cargarEntrenadores(): void {
    this.entrenadorService.listar().subscribe({
      next: (respuesta: Entrenador[]) => {
        this.entrenadores = respuesta;

        if (
          this.entrenadores.length > 0 &&
          this.nuevoPokemon.entrenadorId === 0
        ) {
          this.nuevoPokemon.entrenadorId =
            this.entrenadores[0].id;
        }
      },
      error: (error) => {
        console.error(
          'Error al cargar entrenadores:',
          error
        );

        this.error =
          'No fue posible cargar los entrenadores.';
      }
    });
  }

  registrar(): void {
    this.limpiarMensajes();

    const nombre =
      this.nuevoPokemon.nombre.trim();

    const tipo =
      this.nuevoPokemon.tipo.trim();

    if (!nombre) {
      this.error =
        'El nombre del Pokémon es obligatorio.';
      return;
    }

    if (!tipo) {
      this.error =
        'El tipo del Pokémon es obligatorio.';
      return;
    }

    if (
      !this.nuevoPokemon.nivel ||
      this.nuevoPokemon.nivel < 1 ||
      this.nuevoPokemon.nivel > 100
    ) {
      this.error =
        'El nivel debe estar entre 1 y 100.';
      return;
    }

    if (!this.nuevoPokemon.entrenadorId) {
      this.error =
        'Debes seleccionar un entrenador.';
      return;
    }

    const pokemonARegistrar: PokemonRequest = {
      nombre,
      tipo,
      nivel: Number(this.nuevoPokemon.nivel),
      fechaCaptura:
        this.nuevoPokemon.fechaCaptura,
      entrenadorId:
        Number(this.nuevoPokemon.entrenadorId)
    };

    this.guardando = true;

    this.pokemonService
      .registrar(pokemonARegistrar)
      .subscribe({
        next: () => {
          this.guardando = false;

          this.mensaje =
            'Pokémon registrado correctamente.';

          this.mostrarFormulario = false;

          this.limpiarFormulario();
          this.cargarPokemones();
        },
        error: (error) => {
          console.error(
            'Error al registrar Pokémon:',
            error
          );

          this.guardando = false;

          this.error =
            error.error?.mensaje ||
            error.error?.message ||
            'No fue posible registrar el Pokémon.';
        }
      });
  }

  abrirModalNivel(pokemon: Pokemon): void {
    this.limpiarMensajes();

    this.cerrarModales();

    this.pokemonSeleccionado = pokemon;
    this.nuevoNivel = pokemon.nivel;
    this.mostrarModalNivel = true;
  }

  cerrarModalNivel(): void {
    if (this.actualizandoNivel) {
      return;
    }

    this.mostrarModalNivel = false;
    this.pokemonSeleccionado = null;
    this.nuevoNivel = 1;
  }

  guardarNuevoNivel(): void {
    if (!this.pokemonSeleccionado) {
      return;
    }

    const nivel = Number(this.nuevoNivel);

    if (
      !Number.isInteger(nivel) ||
      nivel < 1 ||
      nivel > 100
    ) {
      this.error =
        'El nivel debe ser un número entero entre 1 y 100.';
      return;
    }

    const pokemon = this.pokemonSeleccionado;

    this.actualizandoNivel = true;

    this.pokemonService
      .actualizarNivel(
        pokemon.id,
        nivel
      )
      .subscribe({
        next: () => {
          this.actualizandoNivel = false;
          this.mostrarModalNivel = false;
          this.pokemonSeleccionado = null;
          this.nuevoNivel = 1;

          this.mensaje =
            `El nivel de ${pokemon.nombre} fue actualizado correctamente.`;

          this.cargarPokemones();
        },
        error: (error) => {
          console.error(
            'Error al actualizar el nivel:',
            error
          );

          this.actualizandoNivel = false;

          this.error =
            error.error?.mensaje ||
            error.error?.message ||
            'No fue posible actualizar el nivel.';
        }
      });
  }

  abrirModalEliminar(pokemon: Pokemon): void {
    this.limpiarMensajes();

    this.cerrarModales();

    this.pokemonSeleccionado = pokemon;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    if (this.eliminandoPokemon) {
      return;
    }

    this.mostrarModalEliminar = false;
    this.pokemonSeleccionado = null;
  }

  confirmarEliminacion(): void {
    if (!this.pokemonSeleccionado) {
      return;
    }

    const pokemon = this.pokemonSeleccionado;

    this.eliminandoPokemon = true;

    this.pokemonService
      .eliminar(pokemon.id)
      .subscribe({
        next: () => {
          this.eliminandoPokemon = false;
          this.mostrarModalEliminar = false;
          this.pokemonSeleccionado = null;

          this.mensaje =
            `${pokemon.nombre} fue eliminado correctamente.`;

          this.cargarPokemones();
        },
        error: (error) => {
          console.error(
            'Error al eliminar Pokémon:',
            error
          );

          this.eliminandoPokemon = false;

          this.error =
            error.error?.mensaje ||
            error.error?.message ||
            'No fue posible eliminar el Pokémon.';
        }
      });
  }

  filtrar(): void {
    this.limpiarMensajes();

    const tipo =
      this.filtroTipo.trim();

    if (!tipo) {
      this.cargarPokemones();
      return;
    }

    this.cargando = true;

    this.pokemonService
      .filtrarPorTipo(tipo)
      .subscribe({
        next: (respuesta: Pokemon[]) => {
          this.pokemones = respuesta;
          this.cargando = false;
        },
        error: (error) => {
          console.error(
            'Error al filtrar Pokémon:',
            error
          );

          this.error =
            'No fue posible filtrar los Pokémon.';

          this.cargando = false;
        }
      });
  }

  quitarFiltro(): void {
    this.filtroTipo = '';
    this.limpiarMensajes();
    this.cargarPokemones();
  }

  alternarFormulario(): void {
    this.mostrarFormulario =
      !this.mostrarFormulario;

    this.limpiarMensajes();

    if (!this.mostrarFormulario) {
      this.limpiarFormulario();
    }
  }

  obtenerIconoTipo(tipo: string): string {
    const tipoNormalizado =
      this.normalizarTexto(tipo);

    const iconos: Record<string, string> = {
      fuego: '🔥',
      agua: '💧',
      electrico: '⚡',
      planta: '🌿',
      hielo: '❄️',
      lucha: '🥊',
      veneno: '☠️',
      tierra: '⛰️',
      volador: '🪽',
      psiquico: '🔮',
      bicho: '🐛',
      roca: '🪨',
      fantasma: '👻',
      dragon: '🐉',
      oscuro: '🌑',
      acero: '⚙️',
      hada: '✨',
      normal: '⭐'
    };

    return iconos[tipoNormalizado] || '🔴';
  }

  obtenerClaseTipo(tipo: string): string {
    const tipoNormalizado =
      this.normalizarTexto(tipo);

    return `tipo-${tipoNormalizado || 'normal'}`;
  }

  obtenerInicialEntrenador(
    entrenadorNombre: string
  ): string {
    if (!entrenadorNombre) {
      return '?';
    }

    return entrenadorNombre
      .trim()
      .charAt(0)
      .toUpperCase();
  }

  private cerrarModales(): void {
    this.mostrarModalNivel = false;
    this.mostrarModalEliminar = false;
  }

  private normalizarTexto(
    valor: string
  ): string {
    return (valor || '')
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(
        /[\u0300-\u036f]/g,
        ''
      );
  }

  private limpiarFormulario(): void {
    this.nuevoPokemon = {
      nombre: '',
      tipo: '',
      nivel: 1,
      fechaCaptura: '',
      entrenadorId:
        this.entrenadores.length > 0
          ? this.entrenadores[0].id
          : 0
    };
  }

  private limpiarMensajes(): void {
    this.mensaje = '';
    this.error = '';
  }
}