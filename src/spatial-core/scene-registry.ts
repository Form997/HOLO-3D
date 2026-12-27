import { validated } from "./transform";
import type { SceneDefinition, SpatialEntity, SpatialTransform } from "./types";

export class SceneRegistry {
  private readonly entities = new Map<string, SpatialEntity>();
  private readonly scenes = new Map<string, SceneDefinition>();

  addScene(scene: SceneDefinition): void {
    if (this.scenes.has(scene.id)) {
      throw new Error(`Scene "${scene.id}" already exists`);
    }
    const ids = new Set(scene.entityIds);
    if (ids.size !== scene.entityIds.length || [...ids].some((id) => !this.entities.has(id))) {
      throw new Error("Scene references must be unique registered entities");
    }
    this.scenes.set(scene.id, { ...scene, entityIds: [...scene.entityIds] });
  }

  getScene(id: string): SceneDefinition | undefined {
    const scene = this.scenes.get(id);
    return scene ? { ...scene, entityIds: [...scene.entityIds] } : undefined;
  }

  addEntity(entity: SpatialEntity): void {
    if (!entity.id.trim()) throw new Error("Missing entity ID");
    if (this.entities.has(entity.id)) {
      throw new Error(`Entity "${entity.id}" already exists`);
    }
    if (entity.parentId !== undefined && !this.entities.has(entity.parentId)) {
      throw new Error(`Parent entity "${entity.parentId}" does not exist`);
    }
    this.entities.set(entity.id, {
      ...entity,
      transform: this.cloneTransform(validated(entity.transform)),
    });
  }

  getEntity(id: string): SpatialEntity | undefined {
    const entity = this.entities.get(id);
    return entity ? { ...entity, transform: this.cloneTransform(entity.transform) } : undefined;
  }

  listEntities(): SpatialEntity[] {
    return [...this.entities.values()].map((entity) => ({
      ...entity,
      transform: this.cloneTransform(entity.transform),
    }));
  }

  updateTransform(id: string, transform: SpatialTransform): void {
    const entity = this.entities.get(id);
    if (!entity) {
      throw new Error(`Entity "${id}" does not exist`);
    }
    this.entities.set(id, {
      ...entity,
      transform: this.cloneTransform(validated(transform)),
    });
  }

  removeEntity(id: string, recursive = false): void {
    if (!this.entities.has(id)) return;
    const children = [...this.entities.values()].filter((entity) => entity.parentId === id);
    if (children.length > 0 && !recursive) {
      throw new Error(`Entity "${id}" has children; use recursive removal`);
    }
    for (const child of children) this.removeEntity(child.id, true);
    this.entities.delete(id);
    for (const scene of this.scenes.values()) {
      scene.entityIds = scene.entityIds.filter((entityId) => entityId !== id);
    }
  }

  private cloneTransform(transform: SpatialTransform): SpatialTransform {
    return {
      position: [...transform.position] as [number, number, number],
      rotation: [...transform.rotation] as [number, number, number],
      scale: [...transform.scale] as [number, number, number],
    };
  }
}
